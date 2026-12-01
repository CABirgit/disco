/* Reuses the authenticated reading analyses without changing book wording. */
(()=>{'use strict';
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;},plain=s=>window.Disco.textHTML(s||'');
 const tokenize=latin=>Array.from(latin.matchAll(/[\p{L}\p{M}]+/gu),m=>({text:m[0],start:m.index,end:m.index+m[0].length}));
 function indexes(fragment,tokens,occurrence=0){const target=tokenize(fragment||'').map(t=>t.text);if(!target.length)return [];const hits=tokens.map((_,i)=>i).filter(i=>target.every((word,j)=>tokens[i+j]?.text===word));const start=hits[occurrence];return start===undefined?[]:target.map((_,i)=>start+i);}
 function create(text){
  const box=make('details',null,'it-text-help'),sentences=text.analysisSentences||text.markingSentences||[];box.append(make('summary','Jeden Satz gliedern · Satzbau und Übersetzungshilfe'));
  let built=false;box.addEventListener('toggle',()=>{if(!box.open||built)return;built=true;
   if(!sentences.length){const parts=text.markingSentences||text.lines?.map((latin,i)=>({id:text.id+':'+i,latin}))||[{id:text.id,latin:text.latin}];for(const s of parts)box.append(window.DiscoSentenceMarking.create(s));box.append(make('p','Zu diesem Text stehen die vorhandenen Wortangaben und die Gesamtübersetzung bereit.','field-help'));for(const term of text.glossary||[])box.append(make('p',(term.term||term.lemma)+': '+term.meaning));if(text.translation){const tr=make('details');tr.append(make('summary','Übersetzung ansehen'),make('p',plain(text.translation)));box.append(tr);}return;}
   box.append(make('p','Wähle einen Satz. Tippe auf ein Wort, um seine Aufgabe und die zugehörigen Wortgruppen zu sehen.','field-help'));
   const label=make('label','Satz auswählen'),select=make('select'),content=make('section');select.setAttribute('aria-label','Satz für die Übersetzungshilfe');sentences.forEach((s,i)=>select.append(new Option((i+1)+'. '+s.latin.slice(0,95),String(i))));label.append(select);box.append(label,content);
   function show(){
    const s=sentences[+select.value],tokens=tokenize(s.latin),latin=make('p',null,'it-mark-latin'),info=make('div',null,'it-word-help');info.setAttribute('aria-live','polite');const groups=(s.groups||[]).map(g=>({...g,indexes:indexes(g.text,tokens,g.occurrence||0)})),buttons=[];let cursor=0;
    function choose(index){
     const matched=groups.filter(g=>g.indexes.includes(index));info.replaceChildren(make('h4',tokens[index].text));
     for(const g of matched){const d=window.DiscoSyntax.definition(g.role),colour=window.DiscoSyntax.colours(g.role),p=make('p');p.style.borderLeft='4px solid '+colour.ink;p.style.paddingLeft='10px';p.append(make('strong',g.role+': '+g.text),make('span',' · '+plain(g.detail||d?.meaning||'')));if(g.translation)p.append(make('span',' · '+plain(g.translation)));info.append(p);}
     for(const h of s.hints||[])if(indexes(h.word,tokens).includes(index))info.append(make('p',(h.word||h.lemma)+': '+(h.meaning||'')+(h.form?' · '+h.form:'')+(h.lemma?' · Grundwort: '+h.lemma:'')));
     for(const c of s.constructions||[])if(indexes(c.text,tokens).includes(index))info.append(make('p',c.type+': '+plain(c.hint||'')+(c.translation?' · '+plain(c.translation):'')));
     if(!matched.length)info.append(make('p','Für dieses Wort ist keine eigene Satzteilangabe hinterlegt. Die vollständige Satzbauhilfe steht darunter.','field-help'));
     for(const[i,b]of buttons.entries()){const g=matched.find(g=>g.indexes.includes(i)),c=g?window.DiscoSyntax.colours(g.role):null;b.style.background=c?.soft||'';b.style.boxShadow=c?'inset 0 -3px '+c.ink:'';b.setAttribute('aria-pressed',String(i===index));}
    }
    for(const[index,t]of tokens.entries()){latin.append(document.createTextNode(s.latin.slice(cursor,t.start)));const b=make('button',t.text,'it-mark-token');b.type='button';b.setAttribute('aria-label',t.text+' erklären');b.onclick=()=>choose(index);buttons.push(b);latin.append(b);cursor=t.end;}latin.append(document.createTextNode(s.latin.slice(cursor)));
    const all=make('details');all.append(make('summary','Vollständiger Satzbau'));for(const g of groups)all.append(make('p',g.role+': '+(g.text||'im Prädikat enthalten')+' · '+plain(g.detail||'')+(g.translation?' · '+plain(g.translation):'')));for(const c of s.constructions||[])all.append(make('p',c.type+': '+c.text+' · '+plain(c.hint||'')+(c.translation?' · '+plain(c.translation):'')));if(s.notes)all.append(make('p',plain(s.notes)));
    const translation=make('details');translation.append(make('summary','Übersetzung dieses Satzes'),make('p',plain(s.translation||'Für diese Satzeinheit ist keine getrennte Übersetzung hinterlegt. Die Gesamtübersetzung steht unter dem Text.')));const marking=window.DiscoSentenceMarking.create(s,{storageId:s.id||text.id+':'+select.value,onWord:choose,extraRoles:[...new Set(groups.map(g=>g.role))]});content.replaceChildren(marking,info,all,translation);
   }
   select.onchange=show;show();if(!text.analysisSentences?.length&&text.translation){const whole=make('details');whole.append(make('summary','Vorhandene Gesamtübersetzung'),make('p',plain(text.translation)));box.append(whole);}
  });return box;
 }
 window.DiscoITTextHelp={create};
})();
