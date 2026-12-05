/* IT-Training: eindeutige Antworten prüfen, offene Antworten mit Kriterien vergleichen. */
(() => {
  'use strict';
  const APP=window.Disco, DATA=window.DISCO_PRACTICE.it, $=id=>document.getElementById(id);
  const excluded=new Set(window.DISCO_CONTENT_POLICY?.excludedTextIds||[]);
  DATA.texts=DATA.texts.filter(t=>!excluded.has(t.id));DATA.exercises=DATA.exercises.filter(e=>!excluded.has(e.textId));
  const catalogue=$('it-catalogue'), detail=$('it-detail');
  const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ');
  const make=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
  const drafts=new Map(), filters=new Map(), privateExercises=new Map(), privateTexts=new Map();
  let selected=null, owner='', graded=false, queue=[], queueContext=null, loadTicket=0;
  const textFor=e=>DATA.texts.find(t=>t.id===e.textId);
  const learningText=text=>! /\bPunkte?\b/i.test(String(text||''))?String(text||''):String(text||'').split(/(?<=[.!?])\s+|;\s*/).map(part=>{
    if(!/\bPunkte?\b/i.test(part))return part;
    const clean=part.replace(/^(?:Je\s+)?(?:\d+|ein|einen|zwei|drei|vier|fünf)\s+Punkte?(?:\s*:\s*|\s+(?:für|je|pro|nur bei|nur für)\s+)/i,'');
    return clean!==part&&!/\bPunkte?\b/i.test(clean)?clean:'';
  }).filter(Boolean).join(' ').trim();
  const progress=e=>APP.getState().progress[e.progressId];
  function button(text,action,cls='button secondary'){const node=make('button',text,cls);node.type='button';node.onclick=action;return node;}
  function record(e,grade){if(graded)return;APP.reviewActivity(e,grade);graded=true;}
  function replaceDetail(...nodes){for(const node of detail.children)node.dispose?.();detail.replaceChildren(...nodes);}
  function list(){loadTicket++;selected=null;replaceDetail();detail.hidden=true;$('it-overview').hidden=false;render();}
  const collectionFor=exercise=>exercise.sourceCollection||'disco';
  const sourceLabel=text=>text.sourceCollection==='samples'?'Freigegebene Probesätze':text.sourceCollection==='artes'?'Artes · Lektion '+text.lesson:text.sourceCollection==='mir'?text.sourceNote:text.sourceCollection==='mythology'?[text.author,text.work,text.passage].filter(Boolean).join(' · '):'Disco-Übungstext';
  function scopeExercises(){
    const collection=$('it-collection').value,lesson=$('it-lesson').value,book=$('it-mir-book').value;
    return DATA.exercises.filter(exercise=>(!collection||collectionFor(exercise)===collection)&&(!(collection==='artes'&&lesson)||exercise.lesson===Number(lesson))&&(!(collection==='mir'&&book)||exercise.book===book)&&(!(collection==='mir'&&lesson)||exercise.sectionId===lesson));
  }
  function matchesFilters(exercise){
    const format=DATA.formats.find(format=>format.id===exercise.formatId),group=$('it-group').value,query=normalize($('it-search').value);
    return(!group||format.group===group)&&(!query||normalize([format.id,format.title,exercise.title,exercise.prompt||'',textFor(exercise)?.title,sourceLabel(textFor(exercise))].join(' ')).includes(query));
  }
  function render(){
    for(const b of document.querySelectorAll('[data-it-entry]'))b.setAttribute('aria-pressed',String(b.dataset.itEntry===$('it-display').value));
    catalogue.replaceChildren();const group=$('it-group').value,query=normalize($('it-search').value),scope=scopeExercises();let count=0;
    const matches=(exercise,format)=>!query||normalize([format.id,format.title,exercise.title,exercise.prompt||'',textFor(exercise)?.title,sourceLabel(textFor(exercise))].join(' ')).includes(query);
    if($('it-display').value==='texts'){
      for(const text of DATA.texts){
        const exercises=scope.filter(exercise=>exercise.textId===text.id).filter(exercise=>{const format=DATA.formats.find(f=>f.id===exercise.formatId);return(!group||format.group===group)&&matches(exercise,format);});
        if(!exercises.length)continue;
        const done=exercises.filter(exercise=>progress(exercise)?.reps>0).length,card=button('',()=>openText(text.id),'practice-card');card.dataset.textId=text.id;
        card.append(make('small',sourceLabel(text)),make('h2',text.title),make('p',exercises.length+(exercises.length===1?' Aufgabe':' Aufgaben')+' zu diesem Text'),make('span',done+' / '+exercises.length+' Übungen bearbeitet','field-help'));catalogue.append(card);count++;
      }
      $('it-count').textContent=count+(count===1?' Text':' Texte')+' · '+scope.length+(scope.length===1?' Übung':' Übungen')+' in dieser Textsammlung';
    }else{
      for(const format of DATA.formats){
        const exercises=scope.filter(exercise=>exercise.formatId===format.id);
        if(!exercises.length||group&&format.group!==group||query&&!exercises.some(exercise=>matches(exercise,format)))continue;
        const done=exercises.filter(exercise=>progress(exercise)?.reps>0).length,card=button('',()=>openFormat(format.id),'practice-card');card.dataset.formatId=format.id;
        card.append(make('small',format.group),make('h2',format.id+' · '+format.title),make('p',format.guide),make('span',done+' / '+exercises.length+' Übungen bearbeitet · '+new Set(exercises.map(exercise=>exercise.textId)).size+' Texte','field-help'));catalogue.append(card);count++;
      }
      $('it-count').textContent=count+' von '+DATA.formats.length+' Aufgabenformaten · '+scope.length+(scope.length===1?' Übung':' Übungen')+' in dieser Textsammlung';
    }
    if(!count)catalogue.append(make('p','Für diese Auswahl gibt es keine passenden Aufgaben. Ändere die Textsammlung, Lektion oder Suche.','it-empty'));
  }
  function returnToQueue(formatId){if(queueContext?.type==='text')openText(queueContext.id);else openFormat(formatId);}
  function openText(id){
    const text=DATA.texts.find(text=>text.id===id);if(!text)return;
    window.DiscoCloud?.trackOpen?.('it-text:'+id);
    loadTicket++;selected={text:id};queueContext={type:'text',id};replaceDetail();detail.hidden=false;$('it-overview').hidden=true;
    detail.append(button('Zurück zur Textauswahl',list,'text-button practice-back'));
    const panel=make('section',null,'panel'),heading=make('h2',text.title);heading.tabIndex=-1;panel.append(make('p',sourceLabel(text),'eyebrow'),heading,make('p','Wähle selbst, welches IT-Format du mit diesem Text üben möchtest. Du kannst auch einen Übersetzungsversuch und mehrere IT-Aufgaben in einer Übung verbinden.','intro'),formatChoices(id));
    const exercises=DATA.exercises.filter(exercise=>exercise.textId===id);queue=exercises.map(exercise=>exercise.id);
    const actions=make('div',null,'it-next-actions');actions.append(button('Wie eine Schularbeit üben',()=>openStudy(id),'button primary'),button('Jeden Satz gliedern',()=>openSentenceWorkshop(id)));panel.append(actions);
    const prepared=make('details',null,'it-prepared-tasks');prepared.append(make('summary','Vorbereitete Aufgaben mit Lösungen ('+exercises.length+')'));
    for(const exercise of exercises){
      const format=DATA.formats.find(format=>format.id===exercise.formatId),choice=button('',()=>openExercise(exercise.id),'it-exercise-choice');choice.dataset.exerciseId=exercise.id;
      const state=progress(exercise),status=!state?.reps?'Noch nicht bearbeitet':state.lastGrade==='again'?'Noch üben':'Bearbeitet';
      choice.append(make('strong',exercise.formatId==='2.4'?'Sätze mit Farben gliedern':exercise.title),make('span',format.id+' · '+format.title+' · '+status));prepared.append(choice);
    }
    panel.append(prepared);detail.append(panel);heading.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
  function formatChoices(textId,currentId=''){
    const section=make('section',null,'it-text-formats');section.append(make('h3','Welche IT-Aufgabe möchtest du üben?'));
    const choices=make('div',null,'it-format-picker'),groupLabel=make('label','Aufgabenbereich'),group=make('select'),taskLabel=make('label','IT-Aufgabe'),task=make('select'),hint=make('p',null,'field-help');group.setAttribute('aria-label','Aufgabenbereich dieses Textes');task.setAttribute('aria-label','IT-Aufgabe dieses Textes');group.append(new Option('Alle Aufgabenbereiche',''));for(const name of new Set(DATA.formats.map(f=>f.group)))group.append(new Option(name,name));groupLabel.append(group);taskLabel.append(task);choices.append(groupLabel,taskLabel);
    const start=button('Ausgewählte Aufgabe üben',()=>{if(task.value)openTextFormat(textId,task.value);},'button primary');start.disabled=true;
    function updateHint(){const format=DATA.formats.find(f=>f.id===task.value);start.disabled=!format;hint.textContent=format?learningText(format.guide):'Alle '+DATA.formats.length+' IT-Formate stehen für diesen Text zur Wahl. Sprachliche Merkmale müssen im Text vorkommen; für Vergleiche wählst du eine zweite Vorlage.';}
    function populate(){const previous=task.value;task.replaceChildren(new Option('IT-Aufgabe auswählen',''));for(const name of new Set(DATA.formats.map(f=>f.group))){if(group.value&&group.value!==name)continue;const options=make('optgroup');options.label=name;for(const f of DATA.formats.filter(f=>f.group===name))options.append(new Option(f.id+' · '+f.title,f.id));task.append(options);}task.value=DATA.formats.some(f=>f.id===previous&&(!group.value||f.group===group.value))?previous:'';updateHint();}
    group.onchange=populate;task.onchange=updateHint;populate();section.append(choices,hint,start);return section;
  }
  async function openStudy(textId){
    APP.showView('it');const ticket=++loadTicket,uid=window.DiscoCloud?.user?.id||'';selected={text:textId,study:true};detail.hidden=false;$('it-overview').hidden=true;replaceDetail(make('p','Textübung wird geladen …','panel'));
    try{const text=await loadText(textId);if(ticket!==loadTicket||uid!==(window.DiscoCloud?.user?.id||''))return;replaceDetail(window.DiscoTextStudy.create({text,formats:DATA.formats,otherTexts:DATA.texts,loadText,onBack:()=>openText(textId)}));window.scrollTo({top:0,behavior:'instant'});}catch(error){if(ticket===loadTicket)replaceDetail(make('p',error.message,'panel'),button('Erneut versuchen',()=>openStudy(textId)),button('Zurück',()=>openText(textId)));}
  }
  function openConstructions(topics){
    APP.showView('it');loadTicket++;selected={constructions:true};detail.hidden=false;$('it-overview').hidden=true;replaceDetail(button('Zurück zum IT-Training',list,'text-button practice-back'),window.DiscoConstructions.create({topics}));window.scrollTo({top:0,behavior:'instant'});
  }
  function openRandom(){
    APP.showView('it');const ticket=++loadTicket;selected={random:true};detail.hidden=false;$('it-overview').hidden=true;
    replaceDetail(window.DiscoRandomExam.create({texts:DATA.texts,formats:DATA.formats,loadText,onBack:list,isCurrent:()=>ticket===loadTicket&&selected?.random===true,onOpen:options=>{if(ticket!==loadTicket)return;loadTicket++;selected={text:options.text.id,study:true};replaceDetail(window.DiscoTextStudy.create({...options,formats:DATA.formats,otherTexts:DATA.texts,loadText,onBack:openRandom}));window.scrollTo({top:0,behavior:'instant'});}}));window.scrollTo({top:0,behavior:'instant'});
  }
  function related(textId,currentId=''){
    const section=make('details',null,'panel it-related');section.append(make('summary','Weitere Aufgaben zu diesem Text'),button('Alle Aufgaben dieses Textes',()=>openText(textId),'button primary'));
    for(const e of DATA.exercises.filter(e=>e.textId===textId&&e.id!==currentId)){const f=DATA.formats.find(f=>f.id===e.formatId),b=button(f.id+' · '+f.title+' — '+e.title,()=>{queue=DATA.exercises.filter(t=>t.textId===textId).map(t=>t.id);queueContext={type:'text',id:textId};openExercise(e.id);},'it-exercise-choice');section.append(b);}section.append(formatChoices(textId,currentId));return section;
  }
  function openTextFormat(textId,formatId){
    const text=DATA.texts.find(t=>t.id===textId),format=DATA.formats.find(f=>f.id===formatId);if(!text||!format)return;window.DiscoCloud?.trackOpen?.('it-format:'+formatId);loadTicket++;selected={text:textId,format:formatId};queueContext={type:'text',id:textId};const tasks=DATA.exercises.filter(e=>e.textId===textId&&e.formatId===formatId);queue=tasks.map(e=>e.id);detail.hidden=false;$('it-overview').hidden=true;
    const panel=make('section',null,'panel');panel.append(make('p',text.title,'eyebrow'),make('h2',format.id+' · '+format.title),guide(format));for(const e of tasks)panel.append(button(e.title,()=>openExercise(e.id),'it-exercise-choice'));
    panel.append(button(['1.2','2.4'].includes(formatId)?'Am ganzen Text üben':'Textbezogene Formatwerkstatt öffnen',()=>openWorkshop(textId,formatId),'button primary'));replaceDetail(button('Zu allen Aufgaben dieses Textes',()=>openText(textId),'text-button practice-back'),panel);window.scrollTo({top:0,behavior:'instant'});
  }
  async function loadText(textId){
    const meta=DATA.texts.find(t=>t.id===textId);if(!meta||excluded.has(textId))throw Error('Dieser Text ist nicht verfügbar.');if(!meta.privateContent)return meta;
    const uid=window.DiscoCloud?.user?.id||'',key=uid+':'+textId;if(privateTexts.has(key))return {...meta,...privateTexts.get(key)};
    const payload=await privateRequest(textId,uid,'/api/it-text/');if(payload.text?.id!==textId)throw Error('Der Text konnte nicht zugeordnet werden.');privateTexts.set(key,payload.text);return {...meta,...payload.text};
  }
  async function openWorkshop(textId,formatId){
    const ticket=++loadTicket,uid=window.DiscoCloud?.user?.id||'',format=DATA.formats.find(f=>f.id===formatId);if(!format)return;selected={text:textId,format:formatId};detail.hidden=false;$('it-overview').hidden=true;replaceDetail(make('p','Textwerkstatt wird geladen …','panel'));
    try{const text=await loadText(textId);if(ticket!==loadTicket||uid!==(window.DiscoCloud?.user?.id||''))return;let done=false;const index=DATA.formats.findIndex(f=>f.id===formatId),item=text.workshopKeys?{progressId:'it:workshop:'+text.id+':'+formatId,rewardKey:text.workshopKeys.slice(index*16,(index+1)*16)}:null;window.DiscoCloud?.trackOpen?.('it-workshop:'+textId+':'+formatId);const workshop=window.DiscoITWorkshop.create({text,format,otherTexts:DATA.texts,loadText,onGrade:grade=>{if(done||!item||uid!==(window.DiscoCloud?.user?.id||''))return;done=true;APP.reviewActivity(item,grade);}});replaceDetail(button('Zu allen Aufgaben dieses Textes',()=>openText(textId),'text-button practice-back'),textCard(text,'Textgrundlage'),workshop,related(textId));window.scrollTo({top:0,behavior:'instant'});
    }catch(error){if(ticket===loadTicket)replaceDetail(make('p',error.message,'panel'),button('Erneut versuchen',()=>openWorkshop(textId,formatId)),button('Zurück',()=>openText(textId)));}
  }
  async function openSentenceWorkshop(textId){
    const text=DATA.texts.find(t=>t.id===textId);if(!text)return;const ticket=++loadTicket,uid=window.DiscoCloud?.user?.id||'';replaceDetail(make('p','Satzwerkstatt wird geladen …','panel'));
    try{const loaded=await loadText(textId);if(ticket!==loadTicket||uid!==(window.DiscoCloud?.user?.id||''))return;
      const source=textCard(loaded,'Satzwerkstatt');if(source.tagName==='DETAILS')source.open=true;source.querySelector('.it-text-help').open=true;replaceDetail(button('Zurück zu den Aufgaben dieses Textes',()=>openText(textId),'text-button practice-back'),source,related(textId));window.scrollTo({top:0,behavior:'instant'});
    }catch(error){if(ticket===loadTicket)replaceDetail(make('p',error.message,'panel'),button('Erneut versuchen',()=>openSentenceWorkshop(textId)),button('Zurück',()=>openText(textId)));}
  }
  function guide(format){
    const box=make('details',null,'it-guide');box.append(make('summary','So gehst du bei diesem Format vor'),make('p',format.guide));
    if(format.pitfalls){const ul=make('ul');for(const text of Array.isArray(format.pitfalls)?format.pitfalls:[format.pitfalls]){const hint=learningText(text);if(hint)ul.append(make('li',hint));}if(ul.children.length)box.append(ul);}return box;
  }
  function openFormat(id){
    const format=DATA.formats.find(f=>f.id===id);if(!format)return;
    window.DiscoCloud?.trackOpen?.('it-format:'+id);
    loadTicket++;selected={format:id};queueContext={type:'format',id};replaceDetail();detail.hidden=false;$('it-overview').hidden=true;
    detail.append(button('Zu allen Aufgabenformaten',list,'text-button practice-back'));
    const panel=make('section',null,'panel'),heading=make('h2',format.id+' · '+format.title);heading.tabIndex=-1;
    const exercises=scopeExercises().filter(e=>e.formatId===id).filter(matchesFilters),textIds=[...new Set(exercises.map(e=>e.textId))];
    panel.append(make('p',format.group,'eyebrow'),heading,make('p',format.guide,'intro'),make('p',exercises.length+' Übungen auf '+textIds.length+' verschiedenen Textgrundlagen. Jede Übung enthält eine Lösung und eine Erklärung.','field-help'),guide(format));
    const current=filters.get(id)||{text:'',status:''},filterBox=make('div',null,'practice-filters it-format-filters');
    function select(labelText,filterKey,options){
      const label=make('label',labelText),control=make('select');control.dataset.filter=filterKey;control.setAttribute('aria-label',labelText);
      for(const[value,text]of options)control.append(new Option(text,value));control.value=current[filterKey];label.append(control);filterBox.append(label);return control;
    }
    const textFilter=select('Textgrundlage','text',[['','Alle Texte'],...textIds.map(id=>{const text=DATA.texts.find(t=>t.id===id);return[id,(text.sourceCollection==='artes'?'Lektion '+text.lesson+' · ':'')+text.title];})]);
    const statusFilter=select('Lernstand','status',[['','Alle Übungen'],['new','Noch nicht bearbeitet'],['again','Noch üben']]);
    const count=make('p',null,'field-help'),choices=make('div',null,'it-exercise-list');count.setAttribute('role','status');
    function update(){
      current.text=textFilter.value;current.status=statusFilter.value;filters.set(id,{...current});
      const matching=exercises.filter(e=>(!current.text||e.textId===current.text)&&(!current.status||(current.status==='new'?!progress(e)?.reps:progress(e)?.lastGrade==='again')));
      queue=matching.map(e=>e.id);choices.replaceChildren();count.textContent=matching.length+' von '+exercises.length+' Übungen';
      for(const e of matching){
        const choice=button('',()=>openExercise(e.id),'it-exercise-choice');choice.dataset.exerciseId=e.id;
        const state=progress(e),status=!state?.reps?'Noch nicht bearbeitet':state.lastGrade==='again'?'Noch üben':'Bearbeitet';
        choice.append(make('strong',e.formatId==='2.4'?'Sätze mit Farben gliedern':e.title),make('span',sourceLabel(textFor(e))+' · '+textFor(e).title+' · '+status));choices.append(choice);
      }
      if(!matching.length)choices.append(make('p','Für diese Auswahl gibt es derzeit keine Übungen. Ändere den Text oder den Lernstand.','it-empty'));
    }
    textFilter.onchange=update;statusFilter.onchange=update;update();panel.append(filterBox,count,choices);detail.append(panel);heading.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
  function textCard(text,kind){
    const section=make('section',null,'panel it-source');section.append(make('p',kind,'eyebrow'),make('h3',text.title));
    if(text.sourceNote)section.append(make('p',text.sourceNote,'field-help'));
    if(text.sourceReference)section.append(make('p','Buchangabe: '+text.sourceReference,'field-help'));
    if(text.sourceContext)section.append(make('p',text.sourceContext,'it-source-context'));
    if(text.author){const citation=make('p',[text.author,text.work,text.passage].filter(Boolean).join(' · '),'field-help');if(/^https:\/\//.test(text.sourceUrl||'')){const link=make('a','Originalquelle öffnen');link.href=text.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';citation.append(document.createTextNode(' · '),link);}section.append(citation);}
    if(text.latin){
      const lines=text.lines?.length?text.lines:text.latin.split(/\n+/).filter(Boolean),ol=make('ol',null,'it-latin-lines');for(const[index,line]of lines.entries()){const item=make('li');if(text.speakers?.[index])item.append(make('span',text.speakers[index]+': ','it-speaker'));item.append(document.createTextNode(line));ol.append(item);}section.append(ol);
      if(text.referenceNotes?.length){const notes=make('details');notes.append(make('summary','Hinweise zum Buchwortlaut'));for(const note of text.referenceNotes)notes.append(make('p','Zeile '+note.line+': '+note.note));section.append(notes);}
      if(text.glossary?.length){const box=make('details'),dl=make('dl',null,'it-glossary');box.append(make('summary','Vokabelangaben'));for(const term of text.glossary)dl.append(make('dt',term.term),make('dd',term.meaning));box.append(dl);section.append(box);}
      section.append(make('p',text.kind||'Disco-Übungstext','field-help'));section.append(window.DiscoITTextHelp.create(text));
      if(text.originalPrompt){const exercise=make('details');exercise.append(make('summary','Grammatik zum Probesatz'),make('p',text.originalPrompt));const answer=make('textarea');answer.rows=4;answer.setAttribute('aria-label','Grammatik zum Probesatz');exercise.append(answer);const solution=make('details');solution.append(make('summary','Lösung und Erklärung'),make('p',text.modelAnswer));exercise.append(solution);section.append(exercise);}
    }else for(const paragraph of(text.text||'').split(/\n+/))section.append(make('p',paragraph));
    if(matchMedia('(max-width:650px)').matches){const fold=make('details',null,'panel it-mobile-source');fold.append(make('summary',kind+' · '+text.title),section);section.classList.remove('panel');return fold;}return section;
  }
  function imageCard(id){
    const illustration=window.DiscoITImages.render(id,DATA.images?.find(image=>image.id===id)),figure=make('figure',null,'it-image');
    figure.innerHTML=illustration.svg;figure.append(make('figcaption',illustration.caption));return figure;
  }
  async function privateRequest(id,uid,prefix='/api/it/'){
    if(!uid)throw Error('Melde dich bei Disco an, um die Buchaufgabe zu öffnen.');
    const path=prefix+id,key=new URL('offline-it/'+uid+path,document.baseURI).href;let cache=null;
    try{if('caches'in window)cache=await caches.open('disco-private-it-v1');}catch{}
    try{const data=await window.DiscoCloud.api(path);if(uid!==window.DiscoCloud?.user?.id)throw Error('Das Konto wurde gewechselt.');try{if(cache)await cache.put(key,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}));}catch{}return data;}
    catch(error){if([401,403,404].includes(error.status)||uid!==window.DiscoCloud?.user?.id)throw error;let saved=null;try{if(cache)saved=await cache.match(key);}catch{}if(saved)return saved.json();throw error;}
  }
  async function openExercise(id){
    const exercise=DATA.exercises.find(exercise=>exercise.id===id),format=DATA.formats.find(format=>format.id===exercise?.formatId);if(!exercise||!format)return;
    if(!queue.includes(id)){queue=scopeExercises().filter(exercise=>exercise.formatId===format.id).map(exercise=>exercise.id);queueContext={type:'format',id:format.id};}
    const ticket=++loadTicket,uid=window.DiscoCloud?.user?.id||'';selected={format:format.id,exercise:id};
    if(!exercise.privateContent){renderExercise(exercise,format);return;}
    replaceDetail(button('Zurück zur Aufgabenauswahl',()=>returnToQueue(format.id),'text-button practice-back'),make('p','Text und Aufgabe werden geladen …','panel'));detail.hidden=false;$('it-overview').hidden=true;
    try{
      const payload=privateExercises.get(id)||await privateRequest(id,uid);
      if(ticket!==loadTicket||uid!==(window.DiscoCloud?.user?.id||''))return;
      if(payload.exercise?.id!==id||payload.exercise.textId!==exercise.textId||payload.exercise.formatId!==exercise.formatId||payload.text?.id!==exercise.textId)throw Error('Die Aufgabe konnte nicht richtig zugeordnet werden.');
      privateExercises.set(id,payload);renderExercise({...exercise,...payload.exercise},format,payload);
    }catch(error){if(ticket!==loadTicket)return;const panel=make('section',null,'panel');panel.append(make('h2',exercise.title),make('p',error.message),button('Erneut versuchen',()=>openExercise(id)));replaceDetail(button('Zurück zur Aufgabenauswahl',()=>returnToQueue(format.id),'text-button practice-back'),panel);}
  }
  function renderExercise(exercise,format,payload){
    const id=exercise.id;window.DiscoCloud?.trackOpen?.('it-exercise:'+id);
    selected={format:format.id,exercise:id};graded=false;replaceDetail();detail.hidden=false;$('it-overview').hidden=true;
    detail.append(button(queueContext?.type==='text'?'Zurück zu den Aufgaben dieses Textes':'Zurück zu '+format.title,()=>returnToQueue(format.id),'text-button practice-back'));
    const heading=make('section',null,'panel it-task-heading'),title=make('h2',format.id==='2.4'?'Hauptsätze, Gliedsätze und satzwertige Konstruktionen':exercise.title);title.tabIndex=-1;
    heading.append(make('p',format.id+' · '+format.title,'eyebrow'),title,make('p','Übung '+(queue.indexOf(id)+1)+' von '+queue.length+' in deiner Auswahl','field-help'),make('p',format.id==='2.4'?'Gliedere die Sätze des Interpretationstextes mit den drei Farben HS, GS und sK.':exercise.prompt,'intro'));if(exercise.wordLimit)heading.append(make('p','Höchstens '+exercise.wordLimit+' Wörter','field-help'));heading.append(guide(format));detail.append(heading);
    const layout=make('div',null,'it-task-layout'),sources=make('div',null,'it-sources'),text=payload?.text||textFor(exercise),comparison=payload?.comparisonTexts?.find(text=>text.id===exercise.comparisonTextId)||DATA.comparisonTexts?.find(text=>text.id===exercise.comparisonTextId);
    if(text)sources.append(textCard(text,'Interpretationstext'));if(comparison)sources.append(textCard(comparison,'Vergleichstext'));if(exercise.imageId)sources.append(imageCard(exercise.imageId));
    if(format.id==='1.2'){
      heading.append(make('p','Schreibe die Bedeutung jedes Bestandteils in Klammern direkt dazu. Nenne das Grundwort bei Verben im Infinitiv, bei Nomen und Adjektiven im Nominativ Singular. Ergänze danach die Bedeutung des ganzen Wortes im Text.','field-help'),make('p','Beispiel: importare = in- (hinein) + portare (tragen) → hineintragen. Personal- und Kasusendungen gehören zur Flexion.','field-help'),button('Alle Wortbildungen dieses Textes üben',()=>openWorkshop(exercise.textId,'1.2')));
    }
    if(format.id==='2.4'){layout.append(sources);detail.append(layout);const nextId=queue[queue.indexOf(id)+1];window.DiscoITSyntax.render({exercise,text,container:layout,onGrade:grade=>record(exercise,grade),onRetry:()=>openExercise(id),onNext:()=>nextId?openExercise(nextId):returnToQueue(format.id),nextLabel:nextId?'Nächste Übung':'Weitere Übungen wählen'});detail.append(related(exercise.textId,id));title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});return;}
    const form=make('form',null,'panel it-answer-form');if(format.id==='1.2')form.classList.add('it-word-formation');form.noValidate=true;const controls=[],saved=drafts.get(id)||{};
    for(const[fieldIndex,field]of exercise.fields.entries()){
      const box=make('fieldset',null,'it-answer-field');box.dataset.fieldId=field.id;box.append(make('legend',field.label));const inputs=[];
      if(['radio','checkboxes'].includes(field.type)){
        for(const optionValue of field.options||[]){
          const option=typeof optionValue==='string'?{id:optionValue,label:optionValue}:optionValue,label=make('label',null,'practice-option'),input=make('input');
          input.type=field.type==='radio'?'radio':'checkbox';input.name=id+'-'+field.id;input.value=option.id;input.checked=field.type==='checkboxes'?(saved[field.id]||[]).includes(option.id):saved[field.id]===option.id;
          const marker=exercise.sourceCollection==='mir'&&exercise.formatId==='4.2'&&/^[A-F]$/.test(option.id)?option.id+'. ':'';
          label.append(input,document.createTextNode(marker+option.label));box.append(label);inputs.push(input);
        }
      }else{
        const roomyWordField=format.id==='1.2'&&field.type==='text',input=make(field.type==='textarea'||roomyWordField?'textarea':field.type==='select'?'select':'input');input.id=id+'-'+field.id;input.setAttribute('aria-label',field.label);
        if(field.type==='textarea'||roomyWordField)input.rows=roomyWordField?3:4;
        if(roomyWordField)input.placeholder='Präfix/Suffix (Bedeutung) + Grundwort (Bedeutung) → Gesamtbedeutung';
        if(field.type==='select'){input.append(new Option('Bitte auswählen',''));for(const optionValue of field.options||[]){const option=typeof optionValue==='string'?{id:optionValue,label:optionValue}:optionValue;input.append(new Option(option.label,option.id));}}
        else{input.autocomplete='off';input.spellcheck=field.type==='textarea';}
        input.value=saved[field.id]??'';box.append(input);inputs.push(input);
      }
      // Originale R/F-Aufgaben behalten ihre IDs und Inhalte; nur falsche Aussagen benötigen eine Korrektur.
      const previous=exercise.fields[fieldIndex-1],condition=field.requiredWhen||(format.id==='4.3'&&field.type==='textarea'&&previous?.type==='radio'?{field:previous.id,value:'falsch'}:null);
      controls.push({field,inputs,box,condition,active:true});form.append(box);
    }
    const value=control=>control.field.type==='checkboxes'?control.inputs.filter(input=>input.checked).map(input=>input.value):control.field.type==='radio'?(control.inputs.find(input=>input.checked)?.value||''):control.inputs[0].value;
    const counter=make('p',null,'field-help');if(exercise.wordLimit)form.append(counter);
    function update(){
      const answers=Object.fromEntries(controls.map(control=>[control.field.id,value(control)]));drafts.set(id,answers);
      for(const control of controls){control.active=!control.condition||normalize(answers[control.condition.field])===normalize(control.condition.value);control.box.hidden=!control.active;for(const input of control.inputs)input.disabled=!control.active;}
      if(exercise.wordLimit){const count=controls.filter(c=>c.active&&['text','textarea'].includes(c.field.type)).map(c=>value(c).trim()).join(' ').split(/\s+/).filter(Boolean).length;counter.textContent=count+' / '+exercise.wordLimit+' Wörter';counter.classList.toggle('over-limit',count>exercise.wordLimit);}
    }
    form.addEventListener('input',update);form.addEventListener('change',update);update();
    const check=make('button','Mit der Lösung vergleichen','button primary');check.type='submit';form.append(check);
    const feedback=make('section',null,'practice-feedback');feedback.hidden=true;feedback.setAttribute('aria-live','polite');form.append(feedback);layout.append(sources,form);detail.append(layout);
    form.onsubmit=event=>{
      event.preventDefault();if(!feedback.hidden)return;
      const active=controls.filter(c=>c.active),empty=active.find(c=>{const answer=value(c);return Array.isArray(answer)?!answer.length:!String(answer).trim();});
      if(empty){APP.toast('Bearbeite zuerst alle sichtbaren Felder.');empty.inputs[0]?.focus();return;}
      if(exercise.wordLimit&&counter.classList.contains('over-limit')){APP.toast('Kürze deine Antwort auf höchstens '+exercise.wordLimit+' Wörter.');return;}
      form.removeEventListener('input',update);form.removeEventListener('change',update);check.hidden=true;feedback.hidden=false;feedback.replaceChildren(make('h3','Lösung und Begründung'));
      let automatic=true,correct=true;
      const repeatedStyles=exercise.formatId==='2.2'?active.map(value).filter((answer,index,all)=>all.indexOf(answer)!==index):[];
      for(const control of controls){
        const expected=control.field.expected,isAutomatic=Array.isArray(expected)&&!['2.3','2.4'].includes(exercise.formatId),row=make('section',null,'it-field-solution');row.append(make('h4',control.field.label));
        if(control.active&&isAutomatic){const answer=value(control),matches=control.field.type==='checkboxes'?[...answer].sort().join('|')===[...expected].sort().join('|'):expected.some(item=>normalize(item)===normalize(answer));const accepted=matches&&!repeatedStyles.includes(answer);correct=correct&&accepted;row.append(make('p',accepted?'Deine Antwort passt.':repeatedStyles.includes(answer)?'Dieses Stilmittel wurde mehrfach zugeordnet. Jede Bezeichnung darf nur einmal vorkommen.':'Vergleiche deine Antwort mit der Lösung.',accepted?'answer-correct':'answer-review'));control.box.classList.toggle('answer-review',!accepted);}
        else if(control.active)automatic=false;
        const readableChoices=exercise.sourceCollection==='mir'&&['radio','checkboxes','select'].includes(control.field.type)&&Array.isArray(expected)?(control.field.options||[]).filter(option=>expected.includes(typeof option==='string'?option:option.id)).map(option=>typeof option==='string'?option:option.label):[];
        row.append(make('p',readableChoices.length?readableChoices.join(control.field.type==='checkboxes'?'\n':' oder '):control.field.model));feedback.append(row);for(const input of control.inputs)input.disabled=true;
      }
      const mirClosedOnly=exercise.sourceCollection==='mir'&&exercise.fields.every(field=>['radio','checkboxes','select'].includes(field.type)&&Array.isArray(field.expected));
      if(exercise.modelAnswer&&!mirClosedOnly)feedback.append(make('h4','Musterlösung'),make('p',exercise.modelAnswer));
      feedback.append(make('h4','Warum diese Lösung passt'),make('p',exercise.explanation));
      if(text?.translation){const translation=make('details');translation.append(make('summary','Übersetzung des Übungstextes ansehen'),make('p',text.translation));feedback.append(translation);}
      const nextId=queue[queue.indexOf(id)+1],next=button(nextId?'Nächste Übung mit einem anderen Text':'Weitere Übungen wählen',()=>nextId?openExercise(nextId):returnToQueue(format.id),'button primary');
      // Beim Satzgefüge können mehrere Übungen denselben Text verwenden.
      if(nextId&&DATA.exercises.find(e=>e.id===nextId)?.textId===exercise.textId)next.textContent='Nächste Aufgabe zu diesem Text';
      if(automatic){record(exercise,correct?'good':'again');feedback.append(make('p',correct?'Richtig gelöst und gespeichert.':'Als „Noch üben“ gespeichert. Die Begründung hilft dir beim nächsten Versuch.','field-help'));}
      else{
        next.disabled=true;feedback.append(make('h4','Prüfe deine offene Antwort'));const rubric=make('ul',null,'it-rubric');
        for(const criterion of exercise.rubric||[]){const text=learningText(criterion);if(!text)continue;const item=make('li'),label=make('label'),tick=make('input');tick.type='checkbox';label.append(tick,document.createTextNode(text));item.append(label);rubric.append(item);}
        feedback.append(rubric,make('p','Prüfe Inhalt und Begründung anhand der Kriterien. Formulierungen dürfen von der Musterlösung abweichen. Bewerte danach selbst, wie sicher deine Antwort ist.','field-help'));
        const ratings=make('div',null,'rating-buttons'),status=make('p',null,'field-help');status.setAttribute('role','status');
        for(const[grade,label]of[['again','Noch üben'],['good','Verstanden']])ratings.append(button(label,()=>{if(graded)return;record(exercise,grade);for(const option of ratings.children)option.disabled=true;status.textContent='Gespeichert.';next.disabled=false;},'button '+(grade==='good'?'good':'again')));
        feedback.append(ratings,status);
      }
      const navigation=make('div',null,'it-next-actions');navigation.append(next,button('Noch einmal bearbeiten',()=>{drafts.delete(id);openExercise(id);}));feedback.append(navigation);feedback.scrollIntoView({block:'start',behavior:'smooth'});
    };
    detail.append(related(exercise.textId,id));title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
  for(const group of new Set(DATA.formats.map(f=>f.group)))$('it-group').append(new Option(group,group));
  function populateSections(){
    const collection=$('it-collection').value,mir=collection==='mir',artes=collection==='artes',book=$('it-mir-book').value;
    $('it-lesson-filter').hidden=!mir&&!artes;$('it-mir-book-filter').hidden=!mir;
    $('it-lesson-label').textContent=mir?'Lektion oder Kapitel':'Lektion';
    const options=artes?(DATA.artesLessons||[]).map(lesson=>[String(lesson.lesson),'Lektion '+lesson.lesson+' · '+lesson.title]):mir?(DATA.mirSections||[]).filter(section=>!book||section.book===book).map(section=>[section.id,(!book?section.book+' · ':'')+section.label]):[];
    $('it-lesson').replaceChildren(new Option(mir?'Alle Lektionen und Kapitel':'Alle Artes-Lektionen',''));
    for(const[value,label]of options)$('it-lesson').append(new Option(label,value));
  }
  $('it-constructions-open').onclick=()=>openConstructions();$('grammar-constructions-open').onclick=()=>openConstructions();$('help-constructions-open').onclick=()=>openConstructions();$('help-exam-open').onclick=openRandom;$('it-random-exam-open').onclick=openRandom;$('grammar-random-exam-open').onclick=openRandom;
  populateSections();
  $('it-collection').onchange=()=>{$('it-mir-book').value='';populateSections();$('it-display').value=$('it-collection').value?'texts':'formats';render();};
  $('it-mir-book').onchange=()=>{populateSections();render();};
  $('it-group').onchange=render;$('it-lesson').onchange=render;$('it-display').onchange=render;$('it-search').oninput=render;
  for(const b of document.querySelectorAll('[data-it-entry]'))b.onclick=()=>{$('it-display').value=b.dataset.itEntry;list();};
  function clearPrivate(){loadTicket++;privateExercises.clear();privateTexts.clear();drafts.clear();filters.clear();queue=[];queueContext=null;}
  window.DiscoIT={open(){const uid=window.DiscoCloud?.user?.id||'';if(uid!==owner){owner=uid;clearPrivate();list();}else if(!selected)render();},openFormat,openText,openExercise,openStudy,openConstructions,openRandom,openTextTasks(id){APP.showView('it');openText(id);}};
  window.addEventListener('disco:logout',()=>{owner='';selected=null;graded=false;clearPrivate();replaceDetail();detail.hidden=true;$('it-overview').hidden=false;catalogue.replaceChildren();});
})();
