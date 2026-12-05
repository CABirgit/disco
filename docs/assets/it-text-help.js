/* All text sentences, with the same checked clause models as the reading area. */
(()=>{'use strict';
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 function sentenceList(text,{onGrade=()=>{},targetLatin='',canCompare=()=>true}={}){
  const box=make('section',null,'it-all-sentences'),sentences=text.analysisSentences||text.markingSentences||[],label=make('label','Satz auswählen'),select=make('select'),content=make('section');select.setAttribute('aria-label','Satz zum Gliedern');for(const[s,i]of sentences.map((s,i)=>[s,i]))select.append(new Option((i+1)+'. '+s.latin,String(i)));label.append(select);box.append(label,content);
  const target=sentences.findIndex(s=>s.latin===targetLatin);if(target>=0)select.value=target;const nav=make('div',null,'sentence-actions'),prev=make('button','Vorheriger Satz','button secondary'),next=make('button','Nächster Satz','button secondary');prev.type=next.type='button';prev.onclick=()=>{select.value=+select.value-1;show();};next.onclick=()=>{select.value=+select.value+1;show();};nav.append(prev,next);box.append(nav);
  function show(){const s=sentences[+select.value];if(!s){content.replaceChildren(make('p','Der Text enthält in dieser Fassung keine Satzeinteilung.'));prev.disabled=next.disabled=true;return;}content.replaceChildren(window.DiscoSentenceMarking.create(s,{mode:'clauses',canCompare,onGrade:grade=>{if(s.progressId&&s.rewardKey)window.Disco.reviewReading(s,grade);onGrade(grade);}}));prev.disabled=+select.value===0;next.disabled=+select.value===sentences.length-1;}
  select.onchange=show;show();return box;
 }
 function create(text){const details=make('details',null,'it-text-help');details.append(make('summary','Alle Sätze in HS, GS und sK gliedern'));let built=false;details.addEventListener('toggle',()=>{if(details.open&&!built){built=true;details.append(sentenceList(text));}});return details;}
 window.DiscoITTextHelp={create,sentenceList};
})();
