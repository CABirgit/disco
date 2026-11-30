/* Local, website-wide search: no questions or textbook passages are sent away. */
(() => {
  'use strict';
  const APP=window.Disco,D=window.DiscoDocus,$=id=>document.getElementById(id);
  const normal=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const stop=new Set('ich du wir ihr sie es der die das ein eine einer einem einen ist sind war was wie warum wieso weshalb kann kannst konnen bitte mir mich dir dich etwas noch einmal erklare erklaren suche suchen nach zu zum zur fur furs auf und oder im in mit von am an den dem des habe hast hat wenn'.split(' '));
  const pages=[
    {title:'Deine Lernrunde',words:'lernen lernkarten vokabeln formen uben lektionen kapitel buch',view:'home',hint:'Wähle Buch, Lektionen und Lernbereiche für deine nächste Runde.'},
    {title:'Mein Fortschritt',words:'fortschritt fallig wiederholen gelernt schwierig',view:'progress',hint:'Hier findest du deinen Lernstand und fällige Lernkarten.'},
    {title:'Tipps und Tricks fürs Übersetzen',words:'ubersetzen ubersetzung ubersetzungshilfe texte satzteile satzanalyse',view:'reading',hint:'Wähle einen Text und übe Satzteile, Konstruktionen und Übersetzung.'},
    {title:'Disco-Quiz',words:'quiz live alleine solo raum raumcode beitreten spielen',view:'quiz',hint:'Du kannst alleine üben oder mit einem Raumcode gemeinsam antreten.'},
    {title:'Dein Look und deine Sammlung',words:'beats belohnung belohnungen sammelkarten avatar figur figuren extras garderobe',view:'club',hint:'Hier findest du deine Figur, Beats und Sammelkarten.'},
    {title:'Passwort und Benutzername ändern',words:'passwort zugangscode login anmelden benutzername konto andern',view:'account',hint:'Unter Mein Konto kannst du deine Anmeldedaten ändern.'},
    {title:'Lernkonten und Lernfortschritt',words:'schuler schulerinnen lernkonten klasse lehrkraft testkonto fortschritt',view:'teacher',teacher:true,hint:'Lege persönliche Zugänge an und öffne die Fortschrittsübersicht.'},
    {title:'Disco als App verwenden',words:'app installieren tablet handy homescreen home bildschirm offline audio',view:'help',hint:'Die Kurzanleitung erklärt Installation und gespeicherte Vokabelaufnahmen.'}
  ];
  const create=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const action=(text,fn)=>{const b=create('button',text,'button secondary dino-search-link');b.type='button';b.onclick=fn;return b;};
  let records=null,building=null,owner='',ticket=0;
  async function index(){
    const id=window.DiscoCloud.user?.id||'';if(records&&owner===id)return records;if(building&&owner===id)return building;owner=id;
    const task=(async()=>{const data=[],cards=APP.getCards();for(let start=0;start<cards.length;start+=180){if(owner!==id)throw Error('account-change');for(const c of cards.slice(start,start+180)){const front=(c.kind==='cloze'?APP.textHTML(window.LatinPlan.cloze(c.front,c.clozeIndex,false)):(window.DiscoQuizQuestions?.questionText(c)||APP.textHTML(c.front))).replace(/\s*Stammformen[\s\S]*$/,'').trim(),answer=APP.textHTML(c.answer);data.push({card:c,front,answer,text:normal(front+' '+APP.textHTML(c.front)+' '+answer+' '+c.area+' '+c.book+' '+c.lesson)});}await new Promise(r=>setTimeout(r,0));}if(owner===id)records=data;return data;})();building=task;try{return await task;}finally{if(building===task)building=null;}
  }
  function section(title){const box=create('section',null,'dino-search-section');box.append(create('h3',title));return box;}
  const form=$('dino-question').form,original=form.onsubmit;
  form.onsubmit=async event=>{
    event.preventDefault();const query=$('dino-question').value.trim();if(!query){original(event);return;}
    const mine=++ticket,uid=window.DiscoCloud.user?.id,terms=normal(query).split(' ').filter(w=>w.length>1&&!stop.has(w)),ids=D.matches(query);
    $('dino-status').textContent='Discodocus sucht …';document.querySelector('.dino-topic-choices').replaceChildren();const host=$('dino-answer');host.dataset.helpKind='search';host.replaceChildren();
    let found=0;
    if(ids.length){const box=section('Einfacher erklärt');for(const id of ids){const topic=window.DISCO_HELP.topics.find(t=>t.id===id);const label=topic?.title||D.titleFor(id)||id.replace(/^role-/,'').replace(/-/g,' ');box.append(action(label,()=>D.showTopic(id)));found++;}host.append(box);}
    const links=terms.length?pages.filter(p=>(!p.teacher||window.DiscoCloud.user?.role==='teacher')&&terms.some(t=>normal(p.title+' '+p.words).split(' ').some(w=>w===t||t.length>3&&w.startsWith(t)))):[];
    if(links.length){const box=section('Auf der Website');for(const p of links.slice(0,4)){const row=create('div',null,'dino-search-page');row.append(action(p.title,()=>{D.close();APP.showView(p.view)}),create('p',p.hint,'field-help'));box.append(row);found++;}host.append(box);}
    try{const all=terms.length?await index():[];if(mine!==ticket||uid!==window.DiscoCloud.user?.id||!$('discodocus-dialog').open)return;
      const seen=new Set();const hits=all.filter(r=>{if(r.card.kind==='vocab'&&r.card.direction==='de-la'||seen.has(r.card.noteId))return false;if(!terms.every(t=>r.text.includes(t)))return false;seen.add(r.card.noteId);return true}).slice(0,7);
      if(hits.length){const box=section('Passende Lernkarten');for(const hit of hits){const c=hit.card,d=create('details',null,'dino-search-card'),summary=create('summary',hit.front.slice(0,180)),meta=create('span',c.book+' · Lektion '+String(c.lesson).padStart(2,'0')+' · '+c.area,'field-help'),answer=create('div',null,'dino-search-answer');let loaded=false;summary.append(meta);d.append(summary,answer);d.addEventListener('toggle',()=>{if(d.open&&!loaded){loaded=true;APP.setHTML(answer,c.kind==='cloze'?window.LatinPlan.cloze(c.front,c.clozeIndex,true):c.answer);if(c.detail)APP.setHTML(answer,answer.innerHTML+'<div class="field-help">'+c.detail+'</div>');}});box.append(d);found++;}host.append(box);}
      $('dino-status').textContent=found?'Wähle einen Treffer.':'Dazu finde ich noch keine passende Erklärung oder Lernkarte. Versuche einen kürzeren Suchbegriff.';
    }catch{if(mine===ticket)$('dino-status').textContent='Die Suche wurde unterbrochen. Bitte versuche es noch einmal.';}
  };
  $('dino-question').placeholder='Zum Beispiel AcI, monēre, Passwort oder Quiz';form.querySelector('label').textContent='Was suchst du oder möchtest du verstehen?';
  document.querySelector('.dino-top-help')?.remove();
  const launcher=create('button',null,'dino-help-launcher');launcher.type='button';launcher.id='discodocus-launcher';launcher.setAttribute('aria-label','Discodocus: Suche und Hilfe öffnen');launcher.title='Suche und Hilfe';
  const image=create('img');image.src='assets/discodocus-question-v2.webp';image.alt='';launcher.append(image);$('private-app').append(launcher);
  let opening=false,openingTimer;launcher.onclick=()=>{if(opening)return;opening=true;launcher.classList.add('munch');const uid=window.DiscoCloud.user?.id;openingTimer=setTimeout(()=>{if(uid&&uid===window.DiscoCloud.user?.id)D.open();launcher.classList.remove('munch');opening=false;},matchMedia('(prefers-reduced-motion: reduce)').matches?0:280);};
  $('discodocus-dialog').addEventListener('close',()=>{ticket++});
  window.addEventListener('disco:logout',()=>{ticket++;owner='';records=null;building=null;clearTimeout(openingTimer);opening=false;launcher.classList.remove('munch')});
})();
