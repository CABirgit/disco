/* Kulturkunde: explicit choice, short sections, personal drafts and reviewed answers. */
(()=>{'use strict';
 const APP=window.Disco,DATA=window.DISCO_CULTURE,$=id=>document.getElementById(id),catalog=$('culture-catalogue'),detail=$('culture-detail');
 const label={MIR:'MIR 5–6',Artes:'Artes',MIR7:'MIR 7',MIR8:'MIR 8',Zusatz:'Vertiefung'},normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const drafts=new Map();let selected=null,group='',owner='';
 function ref(t){return Object.entries(t.books).map(([book,ls])=>label[book]+(ls.length?' · Lektion '+ls.map(n=>String(n).padStart(2,'0')).join(', '):'')).join(' / ');}
 function render(){const term=normal($('culture-search').value.trim()),book=$('culture-book').value;catalog.replaceChildren();let count=0;
  for(const t of DATA.topics){if(book&&!(book in t.books)||group&&t.group!==group||term&&!normal([t.title,t.summary,t.group,...t.terms.map(x=>x.term)].join(' ')).includes(term))continue;
   const b=make('button',null,'culture-topic');b.type='button';b.dataset.topicId=t.id;b.setAttribute('aria-label',t.title+' öffnen');b.append(make('span',t.group,'culture-topic-group'),make('h2',t.title),make('p',t.summary),make('small',ref(t)));
   const seen=t.questions.filter(q=>APP.getState().progress[q.progressId]?.reps>0).length;if(seen)b.append(make('span',seen+' / '+t.questions.length+' Fragen bearbeitet','culture-topic-progress'));b.onclick=()=>openTopic(t.id);catalog.append(b);count++;}
  $('culture-empty').hidden=!!count;$('culture-count').textContent=count+' Themen';
 }
 function drawDiagram(t){if(!t.diagram)return;const [title,labels]=t.diagram,fig=make('figure',null,'culture-diagram');fig.append(make('figcaption',title));const list=make('ol');for(const text of labels)list.append(make('li',text));fig.append(list);detail.append(fig);}
 function openTopic(id){const t=DATA.topics.find(x=>x.id===id);if(!t)return;selected=id;$('culture-overview').hidden=true;detail.hidden=false;detail.replaceChildren();
  const back=make('button','Zur Themenauswahl','text-button culture-back');back.type='button';back.onclick=()=>{selected=null;detail.hidden=true;$('culture-overview').hidden=false;render();$('culture-search').focus();};
  const article=make('article',null,'panel culture-article'),h=make('h2',t.title);h.tabIndex=-1;article.append(make('p',t.group,'eyebrow'),h,make('p',t.summary,'intro'),make('p',ref(t),'culture-book-reference'));detail.append(back,article);
  if(t.image){const fig=make('figure',null,'culture-artwork'),img=make('img');img.src=t.image.src;img.alt=t.image.alt;img.loading='lazy';const cap=make('figcaption',t.image.caption),source=make('a',t.image.credit);source.href=t.image.url;source.target='_blank';source.rel='noopener noreferrer';cap.append(' ',source);fig.append(img,cap);article.append(fig);}
  for(const s of t.sections){const section=make('section',null,'culture-section');section.append(make('h3',s.title),make('p',s.text));article.append(section);}drawDiagram(t);
  const terms=make('section',null,'panel culture-terms');terms.append(make('h3','Begriffe zum Nachschlagen'));const dl=make('dl');for(const term of t.terms)dl.append(make('dt',term.term),make('dd',term.meaning));terms.append(dl);detail.append(terms);
  const practice=make('section',null,'panel culture-practice');practice.append(make('h3','Jetzt du'),make('p','Formuliere deine Antwort. Vergleiche danach mit dem Lösungsvorschlag.','field-help'));
  for(const q of t.questions){const box=make('section',null,'culture-question'),heading=make('h4',q.prompt),input=make('textarea');input.id='culture-answer-'+q.id;input.rows=3;input.setAttribute('aria-label',q.prompt);input.value=drafts.get(q.progressId)||'';input.oninput=()=>drafts.set(q.progressId,input.value);const compare=make('button','Antwort vergleichen','button secondary');compare.type='button';const solution=make('div',null,'culture-solution');solution.hidden=true;solution.append(make('p',q.model));const status=make('p',null,'field-help');status.setAttribute('role','status');let graded=false;
   const tools=make('div',null,'rating-buttons');for(const [grade,text] of [['again','Noch üben'],['good','Verstanden']]){const b=make('button',text,'button '+(grade==='again'?'again':'good'));b.type='button';b.onclick=()=>{if(graded)return;graded=true;APP.reviewActivity(q,grade);for(const n of tools.querySelectorAll('button'))n.disabled=true;status.textContent='Gespeichert.';};tools.append(b);}solution.append(tools,status);compare.onclick=()=>{if(!input.value.trim()){APP.toast('Notiere zuerst deine eigene Antwort.');input.focus();return;}solution.hidden=false;compare.hidden=true;};box.append(heading,input,compare,solution);practice.append(box);}
  detail.append(practice);h.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
 }
 function open(){const uid=window.DiscoCloud?.user?.id||'';if(uid!==owner){owner=uid;drafts.clear();selected=null;detail.replaceChildren();detail.hidden=true;$('culture-overview').hidden=false;$('culture-book').value='';$('culture-search').value='';group='';for(const b of $('culture-groups').children)b.setAttribute('aria-pressed',String(!b.dataset.group));}if(!selected)render();}
 for(const name of ['',...new Set(DATA.topics.map(t=>t.group))]){const b=make('button',name||'Alle Themen');b.type='button';b.dataset.group=name;b.setAttribute('aria-pressed',String(!name));b.onclick=()=>{group=name;for(const x of $('culture-groups').children)x.setAttribute('aria-pressed',String(x===b));render();};$('culture-groups').append(b);}
 $('culture-search').oninput=render;$('culture-book').onchange=render;
 window.DiscoCulture={open,openTopic,id:()=>selected,search:term=>{selected=null;detail.hidden=true;$('culture-overview').hidden=false;$('culture-search').value=term;render();}};
 window.addEventListener('disco:logout',()=>{owner='';drafts.clear();selected=null;detail.replaceChildren();detail.hidden=true;$('culture-overview').hidden=false;catalog.replaceChildren();});
})();
