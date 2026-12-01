/* Contextual help uses curated explanations; questions never leave the browser. */
(() => {
  'use strict';
  const APP=window.Disco,$=id=>document.getElementById(id),topics=window.DISCO_HELP.topics;
  const byId=new Map(topics.map(t=>[t.id,t]));
  const normalize=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const aliases={
    satzteile:['satzteil','satzglieder','satzbau'],kasus:['kasus','fall','faelle'],
    'ao-deklination':['a deklination','o deklination','amica','amicus','templum'],
    'dritte-deklination':['3 deklination','dritte deklination','konsonantische deklination','i stamm','mischstamm'],
    'ue-deklination':['u deklination','e deklination'],kongruenz:['kongruenz','adjektiv','kng'],
    praepositionen:['praeposition','praposition','in und sub'],personalpronomen:['personalpronomen','reflexivpronomen','se sibi'],
    besitzpronomen:['possessiv','demonstrativ','suus','eius'],zahlen:['zahlwort','zahlwoerter','zahlworter'],
    steigerung:['steigerung','komparativ','superlativ'],adverbien:['adverb','adverbien'],
    praesens:['praesens','prasens','konjugation','stammformen'], 'esse-posse':['esse','posse','sum','possunt'],
    imperativ:['imperativ','befehl','verbot','noli','nolite'], 'unregelmaessige-verben':['unregelmassige verben','unregelmaessige verben','ferre','velle','nolle','malle','ire'],
    perfekt:['perfekt','perfektstamm'],imperfekt:['imperfekt'],plusquamperfekt:['plusquamperfekt'],futur:['futur','zukunft'],
    'futur-exakt':['futur exakt','futur ii','futur 2'], 'ppp-passiv':['perfekt passiv','perfektpassiv','ppp und esse'],
    'passiv-praesensstamm':['passiv','passivendung'], 'konjunktiv-praesens-imperfekt':['konjunktiv','modus','aussageweise'],
    'konjunktiv-perfekt-plusquamperfekt':['konjunktiv perfekt','konjunktiv plusquamperfekt'],infinitive:['infinitiv','zeitverhaltnis','zeitverhaeltnis'],
    relativsatz:['relativsatz','relativpronomen','relativer anschluss'], 'fragen-indefinita':['fragepronomen','indefinit','aliquis'],
    aci:['aci','accusativus cum infinitivo','akkusativ mit infinitiv'],nci:['nci','nominativus cum infinitivo'],
    partizipien:['partizip','partizipien','ppa','ppp','pfa'],pc:['pc','participium coniunctum'],
    ablabs:['ablabs','abl abs','ablativus absolutus','ablativus absolut'],deponentien:['deponens','deponent','deponentien'],
    gerundium:['gerundium','gerundien'],'gerundiv-konstruktion':['gerundiv','gerundivum','gerundivkonstruktion'],
    'gerundiv-muessen':['gerundiv mit esse','gerundiv mussen','gerundiv muessen','dativus auctoris'],
    'ut-ne':['ut','ne','finalsatz','konsekutivsatz','zwecksatz'],cum:['cum','cum satz'],
    'indirekte-fragen':['indirekte frage','indirekten frage','indirekter fragesatz'],
    'konjunktiv-hauptsatz':['konjunktiv im hauptsatz','hortativ','optativ','jussiv','prohibitiv'],
    bedingungen:['bedingung','konditional','irrealis','potentialis','si','nisi'],temporalsaetze:['temporalsatz','temporalsatze','postquam','dum','ubi'],
    'genetiv-funktionen':['genitiv','genetiv'],'dativ-funktionen':['dativ'],'ablativ-funktionen':['ablativ'],
    'zeit-ort':['zeitangabe','ortsangabe','richtung','zeitpunkt','dauer'],wortbildung:['wortbildung','vorsilbe','nachsilbe']
  };
  for(const topic of topics)if(topic.aliases?.length)aliases[topic.id]=[...(aliases[topic.id]||[]),...topic.aliases];
  for(const role of [...window.DiscoSyntax.order,'Apposition','Prädikativum','Subjektsakkusativ','Infinitiv im AcI','Dativ des Zwecks','Ausruf']){
    const d=window.DiscoSyntax.definition(role);if(!d)continue;
    const id='role-'+normalize(role).replace(/ /g,'-');
    byId.set(id,{id,title:role,simple:d.meaning,steps:[d.question,d.tip],examples:[{latin:APP.textHTML(d.example),german:APP.textHTML(d.translation)}]});
    aliases[id]=[normalize(role),normalize(role)+'e',normalize(role)+'en',...(role==='Prädikat'?['pradikat','praedikat']:role==='Adverbiale'?['umstandsangabe','adverbiale bestimmung']:role==='Infinitivgruppe'?['infinitivgruppe','infinitivgruppen']:[])];
  }
  aliases['role-objekt'].push('akkusativobjekt','dativobjekt','genitivobjekt');
  function matches(question){
    const q=' '+normalize(question)+' ';if(q.trim().length<2)return [];
    const scored=[];
    for(const [id,list] of Object.entries(aliases)){
      let score=0;
      for(const word of list){const w=normalize(word);if(q.includes(' '+w+' '))score=Math.max(score,w.split(' ').length*10+w.length);}
      if(score)scored.push({id,score});
    }
    scored.sort((a,b)=>b.score-a.score);
    if(!scored.length){for(const t of topics){const title=normalize(t.title);if(normalize(question).length>3&&title.includes(normalize(question)))scored.push({id:t.id,score:1});}}
    if(scored.length&&scored[0].score>=20)return scored.filter(x=>x.score>=scored[0].score-5).slice(0,4).map(x=>x.id);
    return scored.slice(0,4).map(x=>x.id);
  }
  let context={},selected=null,mode='simple',returnFocus=null;
  function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function button(text,fn,cls='button secondary'){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
  function getContext(){
    const view=document.body.dataset.view;
    if(view==='grammar')return window.DiscoGrammar.helpContext?.()||{};
    if(view==='reading'){const c=window.DiscoReader.helpContext?.()||{};if(!c.topicIds?.length&&c.role)c.topicIds=matches(c.role);return c;}
    if(view==='session'){const c=APP.getCurrentCard?.();return {topicIds:matches((c?.topic||'')+' '+APP.textHTML(c?.front||'')),task:c?.kind==='vocab'?'Vokabeln lernen':'Deine Lernkarte'};}
    return {};
  }
  const dialog=el('dialog',null,'dino-dialog');dialog.id='discodocus-dialog';dialog.setAttribute('aria-labelledby','dino-title');
  const head=el('div',null,'dino-dialog-head'),portrait=el('div',null,'dino-dialog-portrait');portrait.append(window.DiscoDocusArt.create('sitting'));
  const titleBox=el('div');titleBox.append(el('p','DEINE HILFE IN DISCO','eyebrow'));const title=el('h2','Discodocus fragen');title.id='dino-title';titleBox.append(title,el('p','Ich helfe dir beim Lernen und bei Fragen zu Disco.','field-help'));
  head.append(portrait,titleBox,button('Schließen',()=>dialog.close(),'button secondary dino-close'));
  const form=el('form',null,'dino-question-form'),label=el('label','Was möchtest du verstehen?','field-label');label.htmlFor='dino-question';
  const input=el('input');input.id='dino-question';input.type='search';input.maxLength=240;input.autocomplete='off';input.placeholder='Zum Beispiel: Was ist ein AcI?';
  const submit=el('button','Erklärung suchen','button primary');submit.type='submit';form.append(label,input,submit);
  const status=el('p',null,'field-help');status.id='dino-status';status.setAttribute('role','status');
  const choices=el('div',null,'dino-topic-choices'),content=el('section',null,'dino-answer');content.id='dino-answer';
  dialog.append(head,form,status,choices,content);document.body.append(dialog);
  function choose(ids,message){
    choices.replaceChildren();content.replaceChildren();selected=null;status.textContent=message;
    for(const id of [...new Set(ids)]){const t=byId.get(id);if(t)choices.append(button(t.title,()=>show(id),'button secondary'));}
  }
  function show(id){
    const t=byId.get(id);if(!t)return;selected=id;content.dataset.helpKind='grammar';choices.replaceChildren();status.textContent='';content.replaceChildren(el('h3',t.title));
    const tabs=el('div',null,'club-tab-tools dino-answer-tabs');
    for(const [value,name] of [['simple','Ganz einfach'],['steps','Schritt für Schritt'],['example','Mit Beispiel']]){const b=button(name,()=>{mode=value;show(id)},'');b.setAttribute('aria-pressed',String(mode===value));tabs.append(b);}content.append(tabs);
    const output=el('div',null,'dino-explanation');output.id='dino-explanation';
    if(mode==='simple'){output.append(el('p',t.simple));const example=t.translationGuide?.[0];if(example){output.append(el('p',example.latin,'latin'),el('p',example.translations.join(' / ')));if(example.note)output.append(el('p',example.note,'field-help'));}}
    if(mode==='steps'){const list=el('ol');for(const step of t.steps)list.append(el('li',step));output.append(list);}
    if(mode==='example'){
      const examples=t.translationGuide?.length?t.translationGuide.slice(0,2):t.examples.slice(0,2).map(x=>({latin:x.latin,translations:[x.german]}));
      for(const ex of examples){const box=el('div',null,'grammar-example');if(ex.label)box.append(el('p',ex.label,'grammar-example-label'));box.append(el('p',ex.latin,'latin'));for(const tr of ex.translations)box.append(el('p',tr));if(ex.note)box.append(el('p',ex.note,'field-help'));output.append(box);}
    }
    content.append(output);
    if(context.hint&&context.topicId===id){const d=el('details',null,'dino-task-hint');d.append(el('summary','Zu deiner zuletzt geprüften Aufgabe'),el('p',context.hint));content.append(d);}
    const grammarId=t.grammarTopicId||id;if(window.DISCO_GRAMMAR.topics.some(topic=>topic.id===grammarId))content.append(button('Zur Übersicht und zu den Übungen',()=>{dialog.close();APP.showView('grammar');window.DiscoGrammar.openTopic(grammarId)},'button secondary dino-open-topic'));
  }
  function open(){
    if(document.querySelector('dialog[open]'))return;
    returnFocus=document.activeElement;context=getContext();mode='simple';input.value='';
    const ids=context.topicId?[context.topicId]:(context.topicIds||[]);
    if(ids.length===1)show(ids[0]);else choose(ids.length?ids:['satzteile','aci','ablabs','deponentien','gerundium'],'Wähle ein Thema oder schreibe deine Frage mit einem Grammatikbegriff.');
    dialog.showModal();input.focus({preventScroll:true});
  }
  form.onsubmit=e=>{e.preventDefault();mode='simple';const q=input.value.trim(),ids=matches(q);if(ids.length===1)show(ids[0]);else if(ids.length)choose(ids,'Dazu passen diese Themen. Welches meinst du?');else if(!q&&context.topicId)show(context.topicId);else choose(context.topicId?[context.topicId]:['satzteile','kasus','praesens'],'Dazu finde ich noch keine passende Erklärung. Nenne einen Grammatikbegriff oder wähle ein Thema.');};
  dialog.addEventListener('close',()=>{input.value='';content.replaceChildren();context={};if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;});
  function helpButton(parent){if(!parent)return;const b=button('Discodocus fragen',open,'button secondary dino-help-button');parent.append(b);}
  const top=button('Discodocus fragen',open,'text-button dino-top-help');top.title='Grammatik einfacher erklären lassen';$('theme-toggle').before(top);
  helpButton(document.querySelector('#grammar-detail .grammar-back-tools'));
  helpButton(document.querySelector('#grammar-exercise-content .card-meta'));
  helpButton(document.querySelector('#session-view .write-answer'));
  helpButton(document.querySelector('#reading-view .page-heading'));
  const intro=el('section',null,'panel dino-welcome');intro.id='discodocus-welcome';
  const img=el('div',null,'dino-welcome-art');img.append(window.DiscoDocusArt.create('wave',{enter:true}));
  const introText=el('div');introText.append(el('p','DISCO + DIPLODOCUS','eyebrow'),el('h2','Ich bin Discodocus!'),el('p','Wenn du bei Latein feststeckst, bringen wir die Sache gemeinsam wieder ins Rollen.'));
  const introButtons=el('div',null,'dino-intro-actions');introButtons.append(button('Etwas erklären lassen',open,'button primary'),button('Alles klar',()=>{intro.hidden=true;try{localStorage.setItem(introKey(),'yes')}catch{}},'text-button'));introText.append(introButtons);intro.append(img,introText);document.querySelector('#home-view .page-heading').after(intro);
  const introKey=()=> 'disco:discodocus-intro:'+String(window.DiscoCloud.user?.id||'guest');
  function updateIntro(){try{intro.hidden=localStorage.getItem(introKey())==='yes'}catch{intro.hidden=false}}
  const help=el('section',null,'panel dino-welcome dino-help-intro'),helpArt=el('div',null,'dino-welcome-art');helpArt.append(window.DiscoDocusArt.create('sitting'));const helpText=el('div');helpText.append(el('h2','Lerne Discodocus kennen'),el('p','Dein Lernbegleiter hilft dir bei Latein und bei den Funktionen von Disco.'),button('Discodocus fragen',open,'button primary'));help.append(helpArt,helpText);document.querySelector('#help-view .page-heading').after(help);
  const quiz=el('aside',null,'quiz-dino-strip');quiz.append(window.DiscoDocusArt.create('skating'),el('p','Bereit für deine nächste Runde?','quiz-dino-copy'));$('quiz-entry').prepend(quiz);
  window.addEventListener('disco:view',()=>{if(dialog.open)dialog.close();updateIntro()});window.addEventListener('disco:login',updateIntro);window.addEventListener('disco:logout',()=>{if(dialog.open)dialog.close();context={};});
  const finishBuddy=window.DiscoDocusArt.create('relaxed');finishBuddy.classList.add('dino-finish-buddy');document.querySelector('#finish-view .finish-panel')?.prepend(finishBuddy);window.DiscoDocus={open,matches,showTopic:show,titleFor:id=>byId.get(id)?.title,close:()=>dialog.close()};updateIntro();
})();
