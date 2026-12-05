/* Local, website-wide search: no questions or textbook passages are sent away. */
(() => {
  'use strict';
  const APP=window.Disco,D=window.DiscoDocus,$=id=>document.getElementById(id);
  const normal=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const stop=new Set('ich du wir ihr sie es der die das ein eine einer einem einen ist sind war was wie warum wieso weshalb kann kannst konnen bitte mir mich dir dich etwas noch einmal erklare erklaren suche suchen nach zu zum zur fur furs auf und oder im in mit von am an den dem des habe hast hat wenn bedeutet bedeuten bedeutung heisst heissen verstehe verstanden funktioniert funktionieren geht mache machen tun komme bekomme erhalte finde finden mochte will wissen erklart nochmal nochmals wo wohin'.split(' '));
  const pages=window.DISCO_SITE_HELP.pages;
  const create=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const action=(text,fn)=>{const b=create('button',text,'button secondary dino-search-link');b.type='button';b.onclick=fn;return b;};
  let records=null,building=null,owner='',ticket=0;
  function siteMatches(query){
    const text=normal(query),phrase=' '+text+' ',terms=text.split(' ').filter(word=>word.length>1&&!stop.has(word));
    return pages.filter(page=>!page.teacher||window.DiscoCloud.user?.role==='teacher').map(page=>{
      let intent=0;
      for(const trigger of page.triggers||[]){const value=normal(trigger);if(value&&phrase.includes(' '+value+' '))intent=Math.max(intent,100+value.split(' ').length*10+value.length);}
      if(page.wordGroups?.length&&page.wordGroups.every(group=>group.some(word=>terms.includes(normal(word)))))intent=Math.max(intent,120);
      const words=normal(page.title+' '+page.words).split(' '),matched=terms.filter(term=>words.some(word=>word===term||term.length>3&&word.length>3&&(word.startsWith(term)||term.startsWith(word)))).length;
      return {page,intent:!!intent,score:intent?(page.priority||0)+intent:matched*3};
    }).filter(hit=>hit.score>0).sort((a,b)=>b.score-a.score);
  }
  function openPage(page){
    D.close();
    if(page.action==='welcome-tour'&&window.DiscoWelcomeTour?.open){window.DiscoWelcomeTour.open();return;}
    if(page.action==='deck'&&window.DiscoBattles?.openDeck){window.DiscoBattles.openDeck();return;}
    APP.showView(page.view);
    if(page.action==='constructions')window.DiscoIT?.openConstructions();
    if(page.action==='exam')window.DiscoIT?.openRandom();
    if(page.action==='stem-forms')window.DiscoStemForms?.open();
  }
  async function index(){
    const id=window.DiscoCloud.user?.id||'';if(records&&owner===id)return records;if(building&&owner===id)return building;owner=id;
    const task=(async()=>{const data=[],cards=APP.getCards();for(let start=0;start<cards.length;start+=180){if(owner!==id)throw Error('account-change');for(const c of cards.slice(start,start+180)){const front=(c.kind==='cloze'?APP.textHTML(window.LatinPlan.cloze(c.front,c.clozeIndex,false)):(window.DiscoQuizQuestions?.questionText(c)||APP.textHTML(c.front))).replace(/\s*Stammformen[\s\S]*$/,'').trim(),answer=APP.textHTML(c.answer);data.push({card:c,front,answer,text:normal(front+' '+APP.textHTML(c.front)+' '+answer+' '+c.area+' '+c.book+' '+c.lesson)});}await new Promise(r=>setTimeout(r,0));}if(owner===id)records=data;return data;})();building=task;try{return await task;}finally{if(building===task)building=null;}
  }
  function siteHelp(p){
    if(p.teacher&&window.DiscoCloud.user?.role!=='teacher')return;
    ticket++;
    const teacher=window.DiscoCloud.user?.role==='teacher',hint=teacher&&p.hintTeacher||p.hint,steps=teacher&&p.stepsTeacher||!teacher&&p.stepsStudent||p.steps;
    const host=$('dino-answer');host.dataset.helpKind='site';host.replaceChildren(create('h3',p.title),create('p',hint));const list=create('ol');for(const step of steps||[])list.append(create('li',step));host.append(list);
    if(teacher&&p.teacherNote)host.append(create('p',p.teacherNote,'field-help'));
    host.append(action(p.actionLabel||'Bereich öffnen',()=>openPage(p)),action('Zur Hilfeübersicht',globalHome));$('dino-status').textContent='';document.querySelector('.dino-topic-choices').replaceChildren();
  }
  function globalHome(){
    ticket++;
    const host=$('dino-answer');host.dataset.helpKind='site';host.replaceChildren(create('h3','Wobei kann ich dir helfen?'),create('p','Frage nach einer Funktion, einem Grammatikbegriff oder einer Vokabel. Oder wähle ein Thema:'));
    const grid=create('div',null,'dino-site-grid');for(const p of pages.filter(p=>!p.teacher||window.DiscoCloud.user?.role==='teacher'))grid.append(action(p.title,()=>siteHelp(p)));host.append(grid);document.querySelector('.dino-topic-choices').replaceChildren();$('dino-status').textContent='';
  }
  function openGlobal(){if(!window.DiscoCloud.user)return;D.open();if($('discodocus-dialog').open)globalHome();}
  D.openGlobal=openGlobal;
  function section(title){const box=create('section',null,'dino-search-section');box.append(create('h3',title));return box;}
  const form=$('dino-question').form;
  form.onsubmit=async event=>{
    event.preventDefault();const query=$('dino-question').value.trim();if(!query){globalHome();return;}
    const mine=++ticket,uid=window.DiscoCloud.user?.id,terms=normal(query).split(' ').filter(w=>w.length>1&&!stop.has(w)),links=siteMatches(query);
    if(links[0]?.intent&&(!links[1]?.intent||links[0].score-links[1].score>=15)){siteHelp(links[0].page);return;}
    const ids=D.matches(query);
    $('dino-status').textContent='Discodocus sucht …';document.querySelector('.dino-topic-choices').replaceChildren();const host=$('dino-answer');host.dataset.helpKind='search';host.replaceChildren();
    let found=0;
    if(ids.length){const box=section('Einfacher erklärt');for(const id of ids){const topic=window.DISCO_HELP.topics.find(t=>t.id===id);const label=topic?.title||D.titleFor(id)||id.replace(/^role-/,'').replace(/-/g,' ');box.append(action(label,()=>{ticket++;D.showTopic(id)}));if(topic?.simple)box.append(create('p',topic.simple,'field-help'));found++;}host.append(box);}
    const cultureHits=terms.length?(window.DISCO_CULTURE?.topics||[]).filter(t=>terms.every(w=>normal(t.title+' '+t.summary+' '+t.terms.map(x=>x.term).join(' ')).includes(w))).slice(0,4):[];
    if(cultureHits.length){const box=section('Kulturkunde');for(const t of cultureHits){box.append(action(t.title,()=>{D.close();APP.showView('culture');window.DiscoCulture.openTopic(t.id)}));found++;}host.append(box);}
    if(links.length){const box=section('Funktionen in Disco');for(const {page:p} of links.slice(0,4)){const row=create('div',null,'dino-search-page');row.append(action(p.title,()=>siteHelp(p)),create('p',p.hint,'field-help'));box.append(row);found++;}host.prepend(box);}
    try{const all=terms.length?await index():[];if(mine!==ticket||uid!==window.DiscoCloud.user?.id||!$('discodocus-dialog').open)return;
      const seen=new Set();const hits=all.filter(r=>{if(r.card.kind==='vocab'&&r.card.direction==='de-la'||seen.has(r.card.noteId))return false;if(!terms.every(t=>r.text.includes(t)))return false;seen.add(r.card.noteId);return true}).slice(0,7);
      if(hits.length){const box=section('Passende Lernkarten');for(const hit of hits){const c=hit.card,d=create('details',null,'dino-search-card'),summary=create('summary',hit.front.slice(0,180)),meta=create('span',c.book+' · Lektion '+String(c.lesson).padStart(2,'0')+' · '+c.area,'field-help'),answer=create('div',null,'dino-search-answer');let loaded=false;summary.append(meta);d.append(summary,answer);d.addEventListener('toggle',()=>{if(d.open&&!loaded){loaded=true;APP.setHTML(answer,c.kind==='cloze'?window.LatinPlan.cloze(c.front,c.clozeIndex,true):c.answer);if(c.detail)APP.setHTML(answer,answer.innerHTML+'<div class="field-help">'+c.detail+'</div>');}});box.append(d);found++;}host.append(box);}
      $('dino-status').textContent=found?'Wähle einen Treffer.':'Dazu finde ich noch keine passende Erklärung oder Lernkarte. Versuche einen kürzeren Suchbegriff.';
    }catch{if(mine===ticket)$('dino-status').textContent='Die Suche wurde unterbrochen. Bitte versuche es noch einmal.';}
  };
  window.DiscoSiteHelp={matches:query=>siteMatches(query).map(hit=>hit.page.id),show:id=>{const page=pages.find(page=>page.id===id);if(page)siteHelp(page);},open:openGlobal};
  $('dino-question').placeholder='Zum Beispiel Deck, Stammformen, AcI oder monēre';form.querySelector('label').textContent='Was suchst du oder möchtest du verstehen?';
  document.querySelector('.dino-top-help')?.remove();
  const launcher=create('button',null,'dino-help-launcher');launcher.type='button';launcher.id='discodocus-launcher';launcher.setAttribute('aria-label','Discodocus: Suche und Hilfe öffnen');launcher.title='Hilfe für ganz Disco';
  const image=create('img');image.src='assets/discodocus-question-v2.webp';image.alt='';launcher.append(image);$('private-app').append(launcher);
  let opening=false,openingTimer;launcher.onclick=()=>{if(opening)return;opening=true;launcher.classList.add('munch');const uid=window.DiscoCloud.user?.id;openingTimer=setTimeout(()=>{if(uid&&uid===window.DiscoCloud.user?.id)openGlobal();launcher.classList.remove('munch');opening=false;},matchMedia('(prefers-reduced-motion: reduce)').matches?0:280);};
  $('discodocus-dialog').addEventListener('close',()=>{ticket++});
  document.querySelectorAll('#discodocus-welcome .primary,.dino-help-intro .primary').forEach(b=>b.onclick=openGlobal);
  window.addEventListener('disco:logout',()=>{ticket++;owner='';records=null;building=null;clearTimeout(openingTimer);opening=false;launcher.classList.remove('munch')});
})();
