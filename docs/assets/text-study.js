/* Ganzer Text, eigene Übersetzung und frei gewählte IT-Werkstätten. */
(()=>{'use strict';
 const make=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
 const button=(text,action,cls='button secondary')=>{const node=make('button',text,cls);node.type='button';node.onclick=action;return node;};
 const owner=()=>String(window.DiscoCloud?.user?.id||'');
 const blocked=id=>(window.DISCO_CONTENT_POLICY?.excludedTextIds||[]).includes(id);
 const blockedText=text=>[text?.id,text?.sourceTextId,text?.sourceId,text?.originalId].some(id=>id&&blocked(id));
 const canonicalId=text=>String(text?.sourceTextId||text?.id||'');
 const normalizeAnswer=value=>String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[.,;:!?]/g,'').trim().replace(/\s+/g,' ');
 const grammarCorrect=(exercise,value)=>exercise.type==='input'?(exercise.answers||[]).some(answer=>normalizeAnswer(answer)===normalizeAnswer(value)):exercise.type==='mark'&&(exercise.target||[]).length?((value.match(/[\p{L}\p{M}]+/gu)||[]).map(normalizeAnswer).sort().join('|')===(exercise.target||[]).flatMap(word=>String(word).match(/[\p{L}\p{M}]+/gu)||[]).map(normalizeAnswer).sort().join('|')):false;
 const rewardMeta=exercise=>typeof exercise?.progressId==='string'&&exercise.progressId.startsWith('grammar:exam:')&&/^[a-f0-9]{16}$/.test(exercise.rewardKey||'')?{progressId:exercise.progressId,rewardKey:exercise.rewardKey,book:exercise.book||'Latein'}:null;
 const plain=value=>String(value||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
 let current=null;
 function withoutRewards(value){
  if(Array.isArray(value))return value.map(withoutRewards);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>!['rewardKey','rewardKeys','workshopKeys','progressId'].includes(key)).map(([key,v])=>[key,withoutRewards(v)]));
  return value;
 }
 function prepareText(source){
  const text=withoutRewards(source),sentences=text.analysisSentences||text.markingSentences||text.sentences||[];
  text.analysisSentences=sentences;
  if(!text.latin)text.latin=sentences.map(s=>s.latin).filter(Boolean).join('\n');
  return text;
 }
 const conditions={
  '1.1':'Das verwandte lateinische Wort muss im Text stehen; die Wortherkunft muss belegt sein.',
  '1.2':'Eine echte Präfix- oder Suffixbildung muss vorkommen. Fehlende Modelle bedeuten nicht, dass ein Wort einfach ist.',
  '1.3':'Es braucht eine Zusammensetzung aus selbstständigen Grundwörtern; ein Präfixverb genügt nicht.',
  '1.4':'Mehrere verschiedene Wörter derselben Wortart müssen ein Wortfeld bilden.',
  '1.5':'Sammle nur Wörter, die im Text stehen und zum gewählten Sachfeld passen.',
  '1.6':'Verschiedene Wörter derselben Familie müssen vorkommen; Flexionsformen allein genügen nicht.',
  '1.7':'Ein im Kontext sinnähnliches Wortpaar muss tatsächlich vorkommen.',
  '1.8':'Ein belegbarer sprachlicher oder situativer Gegensatz muss vorhanden sein.',
  '2.1':'Das Stilmittel muss die Definition erfüllen und im Wortlaut belegbar sein.',
  '2.2':'Für mehrere Zuordnungen braucht der Text mehrere belegbare Stilmittel.',
  '2.3':'Ein Verweisausdruck und sein Bezug müssen aus dem Text erschließbar sein.',
  '2.4':'Gliedere die Sätze des ganzen Textes. Geprüfte Satzmodelle sind die Vergleichsgrundlage.',
  '2.6':'Es braucht mindestens zwei inhaltliche Schritte, die sich reihen lassen.',
  '2.7':'Deine Abschnitte müssen den ganzen Text lückenlos abdecken.',
  '3.1':'Die Ergänzung muss die Aussage des gewählten Textabschnitts wiedergeben.',
  '4.4':'Du brauchst einen zweiten passenden Text mit deutscher Übersetzung.',
  '4.5':'Du brauchst einen zweiten passenden Text mit deutscher Übersetzung.',
  '4.6':'Ein verfügbares Bild muss einen tatsächlichen Bezug zum Text haben.',
  '4.7':'Wähle einen zweiten Text mit inhaltlich belegbaren Gemeinsamkeiten.',
  '4.8':'Wähle einen zweiten Text und vergleiche denselben Gesichtspunkt auf beiden Seiten.',
  '4.9':'Ein zweiter Text muss Gemeinsamkeiten und Unterschiede erkennen lassen.',
  '4.10':'Wähle eine zweite Vorlage, die sich zu Thema, Gedankengang und Aussage vergleichen lässt.',
  '5.1':'Eine Aussage muss an verschiedenen Stellen belegbar sein.',
  '5.2':'Jede Aussage braucht einen eigenen passenden lateinischen Beleg.',
  '7.3':'Im Text muss eine Person dargestellt sein, deren Eigenschaften sich belegen lassen.',
  '7.4':'Der Text braucht eine Situation, für die sich ein anderer Ausgang entwerfen lässt.',
  '7.5':'Die Fortsetzung muss an das vorhandene Textende anschließen.'
 };
 function create({text:source,itText:itSource=source,formats=window.DISCO_PRACTICE?.it?.formats||[],otherTexts=window.DISCO_PRACTICE?.it?.texts||[],loadText,onBack,initialFormats=[],intro='',grammarExercises=[],allowFormatSelection=true}={}){
  current?.dispose();
  const box=make('article',null,'text-study'),uid=owner();
  if(!uid){box.append(make('p','Melde dich an, um einen ganzen Text zu üben.','panel'));return box;}
  if(!source?.id||!itSource?.id||blockedText(source)||blockedText(itSource)){box.append(make('p','Dieser Text ist nicht verfügbar.','panel'));return box;}
  const text=prepareText(source),itText=itSource===source?text:prepareText(itSource),separate=itText.id!==text.id,available=formats.filter(f=>f?.id&&f.title),byId=new Map(available.map(f=>[f.id,f])),grammar=grammarExercises.filter(e=>e?.id&&['input','mark','translation'].includes(e.type)),grammarIds=grammar.map(e=>e.id);
  const textId=canonicalId(source),itTextId=canonicalId(itSource),workshopMeta=new Map();
  for(const format of available){const index=formats.findIndex(f=>f.id===format.id),rewardKey=typeof itSource.workshopKeys==='string'?itSource.workshopKeys.slice(index*16,(index+1)*16):'';if(index>=0&&/^[a-f0-9]{16}$/.test(rewardKey))workshopMeta.set(format.id,{progressId:'it:workshop:'+itTextId+':'+format.id,rewardKey});}
  const studyId=separate?text.id+'::'+itText.id:text.id,key='disco:text-study:v1:'+encodeURIComponent(uid)+':'+encodeURIComponent(studyId),widgets=new Map();
  let state={version:1,translation:'',selected:[],active:'',tasks:{},grammar:{},grammarRatings:{},grammarIds,completed:false},storageOK=true,disposed=false,lastWorkshop='';const reviewedAttempts=new Map();
  try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved?.version===1){
    state.translation=typeof saved.translation==='string'?saved.translation.slice(0,100000):'';
    state.selected=Array.isArray(saved.selected)?[...new Set(saved.selected.filter(id=>byId.has(id)))]:[];
    state.active=state.selected.includes(saved.active)?saved.active:state.selected[0]||'';
    state.completed=saved.completed===true&&JSON.stringify(saved.grammarIds||[])===JSON.stringify(grammarIds);
    if(saved.grammar&&typeof saved.grammar==='object')for(const id of grammarIds)if(typeof saved.grammar[id]==='string')state.grammar[id]=saved.grammar[id].slice(0,20000);
    if(saved.grammarRatings&&typeof saved.grammarRatings==='object')for(const id of grammarIds){const rating=saved.grammarRatings[id];if(rating&&['good','again'].includes(rating.grade)&&typeof rating.answer==='string')state.grammarRatings[id]={grade:rating.grade,answer:rating.answer.slice(0,20000)};}
    if(saved.tasks&&typeof saved.tasks==='object'&&!Array.isArray(saved.tasks))for(const id of byId.keys()){
     const draft=saved.tasks[id];if(!draft||typeof draft!=='object')continue;
     state.tasks[id]={status:['done','unsuitable'].includes(draft.status)?draft.status:'',note:typeof draft.note==='string'?draft.note.slice(0,4000):'',fields:{}};
     if(draft.fields&&typeof draft.fields==='object'&&!Array.isArray(draft.fields))for(const [field,value]of Object.entries(draft.fields).slice(0,300))if(value&&typeof value==='object')state.tasks[id].fields[field]={value:typeof value.value==='string'?value.value.slice(0,20000):'',checked:value.checked===true};
    }
   }else{state.selected=[...new Set(initialFormats.filter(id=>byId.has(id)))];state.active=state.selected[0]||'';}
  }catch{storageOK=false;}
  if(!allowFormatSelection){const selected=[...new Set(initialFormats.filter(id=>byId.has(id)))];if(JSON.stringify(selected)!==JSON.stringify(state.selected))state.completed=false;state.selected=selected;state.active=selected.includes(state.active)?state.active:selected[0]||'';}
  const valid=()=>!disposed&&owner()===uid&&!blockedText(text)&&!blockedText(itText);
  function trackOpen(id){if(!valid())return;try{window.DiscoCloud?.trackOpen?.(id)?.catch?.(()=>{});}catch{}}
  function review(meta,grade='good',signature=''){if(!valid()||!meta)return;const attempt=String(signature);if(reviewedAttempts.get(meta.progressId)===attempt)return;reviewedAttempts.set(meta.progressId,attempt);if(grade==='good')window.Disco?.reviewActivity?.(meta,'good');else window.Disco?.reviewActivity?.(meta,'again',{reward:false});}
  for(const id of new Set([textId,itTextId]))trackOpen('it-text:'+id);
  const task=id=>Object.hasOwn(state.tasks,id)?state.tasks[id]:state.tasks[id]={status:'',note:'',fields:{}};
  const savedStatus=make('p',null,'field-help text-study-save');savedStatus.setAttribute('role','status');
  function save(){
   if(!valid())return;
   try{localStorage.setItem(key,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}
   savedStatus.textContent=storageOK?'Für dein Konto auf diesem Gerät gespeichert.':'Deine Eingaben bleiben in dieser Ansicht erhalten. Der Browser kann sie derzeit nicht dauerhaft speichern.';
  }
  function controls(widget){
   const used=new Map();return [...widget.querySelectorAll('input,textarea,select')].map((node,index)=>{
    const stem=node.tagName+':'+(node.name||node.getAttribute('aria-label')||String(index)),count=used.get(stem)||0;used.set(stem,count+1);return {node,key:stem+':'+count};
   });
  }
  function snapshot(id,widget){
   if(!valid()||id==='1.2')return;
   const fields=task(id).fields;for(const {node,key}of controls(widget))fields[key]={value:String(node.value||'').slice(0,20000),checked:node.checked===true};
  }
  function restore(id,widget){
   if(id==='1.2')return;
   const restored=new WeakSet();
   const apply=()=>{
    if(!valid())return;
    for(const {node,key}of controls(widget)){
     if(restored.has(node))continue;restored.add(node);const field=task(id).fields[key];if(!field)continue;
     node.value=field.value;if(node.type==='checkbox'||node.type==='radio')node.checked=field.checked;
     if(node.tagName==='SELECT'&&field.value)node.dispatchEvent(new Event('change',{bubbles:true}));
    }
   };
   apply();
   const observer=typeof MutationObserver==='function'?new MutationObserver(apply):null;observer?.observe(widget,{childList:true,subtree:true});
   return observer;
  }
  function persistWidgets(){for(const [id,item]of widgets)snapshot(id,item.node);save();}
  const back=button('Zurück zu den Aufgaben dieses Textes',()=>{if(!valid())return;persistWidgets();box.dispose();onBack?.();},'text-button practice-back');if(onBack)box.append(back);
  const heading=make('header',null,'text-study-heading'),title=make('h2','Wie eine Schularbeit üben');title.tabIndex=-1;
  heading.append(make('p',text.title,'eyebrow'),title,make('p',intro||(separate?'Übersetze die erste Vorlage und bearbeite deine IT-Aufgaben zur zweiten. Vergleichslösungen öffnest du nach Abschluss deiner Übung.':'Übersetze den ganzen Text und wähle deine IT-Aufgaben. Vergleichslösungen öffnest du nach Abschluss deiner Übung.'),'intro'));box.append(heading);
  function sourceCard(t,label){
   const panel=make('section',null,'panel text-study-source');if(label)panel.append(make('p',label,'eyebrow'));panel.append(make('h3',t.title));
   if(t.sourceNote)panel.append(make('p',t.sourceNote,'field-help'));
   if(t.author)panel.append(make('p',[t.author,t.work,t.passage].filter(Boolean).join(' · '),'field-help'));
   const lines=Array.isArray(t.lines)&&t.lines.length?t.lines:t.analysisSentences.length?t.analysisSentences.map(s=>s.latin):String(t.latin||'').split(/\n+/).filter(Boolean),latin=make('ol',null,'it-latin-lines');
   for(const line of lines)latin.append(make('li',line));panel.append(latin);
   if(t.glossary?.length){const hints=make('details'),dl=make('dl',null,'it-glossary');hints.append(make('summary','Wortangaben'));for(const item of t.glossary)dl.append(make('dt',item.term||item.lemma),make('dd',item.meaning));hints.append(dl);panel.append(hints);}
   return panel;
  }
  const sourcePanel=sourceCard(text,separate?'Übersetzungstext':'Textgrundlage');
  const translationPanel=make('section',null,'panel text-study-translation'),translationLabel=make('label','Dein Übersetzungsversuch zum ganzen Text'),translation=make('textarea');translation.rows=10;translation.maxLength=100000;translation.value=state.translation;translation.setAttribute('aria-label','Übersetzung des ganzen Textes');translation.placeholder='Formuliere deine Übersetzung auf Deutsch …';translationLabel.append(translation);translationPanel.append(translationLabel,savedStatus);box.append(sourcePanel,translationPanel);
  translation.oninput=()=>{if(!valid())return;state.translation=translation.value;save();};
  if(separate)box.append(sourceCard(itText,'Text für die IT-Aufgaben'));
  const picker=make('details',null,'panel text-study-picker');picker.open=!state.selected.length;picker.append(make('summary','IT-Aufgaben auswählen'),make('p','Alle Formate stehen zur Wahl. Prüfe, ob das verlangte Merkmal im IT-Text vorkommt; für Vergleiche brauchst du eine passende zweite Vorlage.','field-help'));
  const count=make('p',null,'field-help');count.setAttribute('aria-live','polite');picker.append(count);const checks=new Map();
  for(const group of new Set(available.map(f=>f.group||'IT-Aufgaben'))){
   const section=make('details',null,'text-study-format-group');section.append(make('summary',group));
   for(const format of available.filter(f=>(f.group||'IT-Aufgaben')===group)){
    const label=make('label',null,'text-study-format'),check=make('input');check.type='checkbox';check.checked=state.selected.includes(format.id);check.value=format.id;check.setAttribute('aria-label',format.id+' · '+format.title);checks.set(format.id,check);
    const words=make('span');words.append(make('strong',format.id+' · '+format.title));if(conditions[format.id])words.append(make('span',conditions[format.id],'field-help'));label.append(check,words);section.append(label);
    check.onchange=()=>{if(!valid())return;persistWidgets();state.selected=available.filter(f=>checks.get(f.id).checked).map(f=>f.id);if(!state.selected.includes(state.active))state.active=state.selected[0]||'';state.completed=false;render();save();};
   }
   picker.append(section);
  }
  picker.hidden=!allowFormatSelection;box.append(picker);
  const taskArea=make('section',null,'text-study-tasks'),tabs=make('div',null,'text-study-tabs'),workspace=make('div'),assessment=make('section',null,'panel text-study-assessment'),assessmentLabel=make('label','Stand dieser Aufgabe'),assessmentSelect=make('select'),noteLabel=make('label','Begründung / Notiz zu diesem Format'),note=make('textarea');
  assessmentSelect.setAttribute('aria-label','Stand dieser Aufgabe');for(const [value,label]of [['','Noch in Arbeit'],['done','Bearbeitet'],['unsuitable','Für diesen Text nicht passend']])assessmentSelect.append(new Option(label,value));assessmentLabel.append(assessmentSelect);note.rows=3;note.maxLength=4000;note.setAttribute('aria-label','Begründung oder Notiz zum Aufgabenformat');noteLabel.append(note);assessment.append(assessmentLabel,noteLabel);taskArea.append(make('h3','Deine IT-Aufgaben'),tabs,workspace,assessment);box.append(taskArea);
  assessmentSelect.onchange=()=>{if(!valid()||!state.active)return;task(state.active).status=assessmentSelect.value;save();};note.oninput=()=>{if(!valid()||!state.active)return;task(state.active).note=note.value;save();};
  const grammarArea=make('section',null,'text-study-grammar'),grammarInputs=new Map(),grammarFeedback=new Map();grammarArea.hidden=!grammar.length;
  if(grammar.length)grammarArea.append(make('h3','Deine Grammatikaufgaben'));
  for(const [index,exercise]of grammar.entries()){
   const section=make('section',null,'panel text-study-grammar-task');section.append(make('h4','Aufgabe '+(index+1)+(exercise.topicTitle?' · '+exercise.topicTitle:'')),make('p',exercise.prompt));if(exercise.latin)section.append(make('p',exercise.latin,'latin'));
   const label=make('label',exercise.type==='translation'?'Deine Übersetzung':exercise.type==='mark'?'Schreibe die passenden lateinischen Wörter ab.':'Deine Lösung'),input=make(exercise.type==='input'?'input':'textarea');if(input.tagName==='TEXTAREA')input.rows=exercise.type==='translation'?4:2;input.value=state.grammar[exercise.id]||'';input.setAttribute('aria-label','Grammatikaufgabe '+(index+1));input.autocomplete='off';input.oninput=()=>{if(!valid())return;state.grammar[exercise.id]=input.value;delete state.grammarRatings[exercise.id];if(state.completed){state.completed=false;render();}save();};label.append(input);const feedback=make('div',null,'text-study-grammar-feedback');section.append(label,feedback);grammarInputs.set(exercise.id,input);grammarFeedback.set(exercise.id,feedback);grammarArea.append(section);
  }
  box.append(grammarArea);for(const topicId of new Set(grammar.map(exercise=>exercise.topicId).filter(id=>typeof id==='string'&&id)))trackOpen('grammar:'+topicId);
  const end=make('section',null,'panel text-study-end'),message=make('p',null,'field-help');message.setAttribute('role','status');
  const finish=button('Übung abschließen und vergleichen',()=>{
   if(!valid()||state.completed)return;persistWidgets();
   if(!state.translation.trim()){message.textContent='Notiere zuerst deinen Übersetzungsversuch zum ganzen Text.';translation.focus();return;}
   const missingGrammar=grammar.find(e=>!String(state.grammar[e.id]||'').trim());if(missingGrammar){message.textContent='Bearbeite zuerst die ausgewählten Grammatikaufgaben.';grammarInputs.get(missingGrammar.id).focus();return;}
   const missing=state.selected.find(id=>!task(id).status||(task(id).status==='unsuitable'&&!task(id).note.trim()));
   if(missing){state.active=missing;render();message.textContent='Markiere die bearbeiteten Aufgaben. Wenn ein Format nicht zum Text passt, begründe das kurz.';assessmentSelect.focus();return;}
   for(const exercise of grammar)if(['input','mark'].includes(exercise.type)){const answer=String(state.grammar[exercise.id]||'');review(rewardMeta(exercise),grammarCorrect(exercise,answer)?'good':'again',normalizeAnswer(answer));}
   state.completed=true;message.textContent='Die Übung ist abgeschlossen. Vergleiche jetzt deine Übersetzung und öffne in den Aufgaben die jeweilige Prüfung.';render();save();
  },'button primary');
  const resume=button('Weiter üben, Lösungen wieder ausblenden',()=>{if(!valid())return;persistWidgets();for(const item of widgets.values())item.observer?.disconnect();widgets.clear();state.completed=false;message.textContent='Deine Entwürfe bleiben erhalten. Die Vergleichslösungen sind wieder ausgeblendet.';render();save();});
  const comparison=make('div',null,'text-study-comparison');end.append(finish,resume,message,comparison);box.append(end);
  async function secondText(id){
   if(!valid()||blocked(id)||!otherTexts.some(t=>t.id===id))throw Error('Dieser Vergleichstext ist nicht verfügbar.');
   const loaded=loadText?await loadText(id):otherTexts.find(t=>t.id===id);
   if(!valid())throw Error('Das Konto wurde gewechselt.');if(!loaded||loaded.id!==id||blockedText(loaded))throw Error('Dieser Vergleichstext ist nicht verfügbar.');return prepareText(loaded);
  }
  function getWidget(id){
   if(widgets.has(id))return widgets.get(id).node;
   let node;
   const nodeValid=()=>valid()&&widgets.get(id)?.node===node&&state.selected.includes(id)&&state.active===id;
   node=window.DiscoITWorkshop.create({text:itText,format:byId.get(id),otherTexts:otherTexts.filter(t=>!blockedText(t)).map(withoutRewards),loadText:secondText,canCompare:()=>nodeValid()&&state.completed,onGrade:grade=>{if(!['good','again'].includes(grade)||!nodeValid()||!state.completed||task(id).status!=='done')return;const meta=workshopMeta.get(id);if(!meta)return;const signature=JSON.stringify({fields:controls(node).map(({node,key})=>[key,node.value||'',node.checked===true]),marking:[...node.querySelectorAll('button')].filter(button=>button.getAttribute('aria-pressed')!==null).map(button=>[button.getAttribute('aria-label')||button.textContent,button.getAttribute('aria-pressed')])});review(meta,grade,signature);}});
   const item={node,observer:null};widgets.set(id,item);item.observer=restore(id,node);
   const changed=()=>{if(!valid())return;snapshot(id,node);save();};node.addEventListener('input',changed);node.addEventListener('change',changed);return node;
  }
  function render(){
   if(!valid())return;
   box.classList.toggle('text-study-complete',state.completed);count.textContent=state.selected.length+' von '+available.length+' Formaten ausgewählt';tabs.replaceChildren();workspace.replaceChildren();assessment.hidden=!state.active;taskArea.hidden=!allowFormatSelection&&!state.selected.length;
   for(const id of state.selected){const f=byId.get(id),b=button(f.id+' · '+f.title,()=>{if(!valid())return;persistWidgets();state.active=id;render();save();},'button secondary');b.setAttribute('aria-pressed',String(state.active===id));tabs.append(b);}
   if(state.active){workspace.append(getWidget(state.active));if(lastWorkshop!==state.active){lastWorkshop=state.active;trackOpen('it-workshop:'+itTextId+':'+state.active);}const draft=task(state.active);assessmentSelect.value=draft.status;note.value=draft.note;}
   else{lastWorkshop='';workspace.append(make('p','Wähle oben die IT-Formate, die du zu diesem Text bearbeiten möchtest.','panel field-help'));}
   finish.hidden=state.completed;resume.hidden=!state.completed;comparison.replaceChildren();
   for(const exercise of grammar){const feedback=grammarFeedback.get(exercise.id);feedback.replaceChildren();if(state.completed){const model=exercise.type==='translation'?exercise.model:exercise.type==='mark'?(exercise.target||[]).join(' '):(exercise.answers||[]).join(' / ');feedback.append(make('h4',exercise.type==='translation'?'Mögliche Übersetzung':'Vergleichslösung'),make('p',plain(model)),make('p',exercise.explanation,'field-help'));
    if(exercise.type==='translation'){
     const rating=state.grammarRatings[exercise.id],answer=String(state.grammar[exercise.id]||''),rated=rating?.answer===answer;
     if(rated)feedback.append(make('p',rating.grade==='good'?'Nach deinem Vergleich als richtig eingeordnet.':'Zum Weiterüben vorgemerkt.','field-help'));
     else{const actions=make('div',null,'rating-buttons'),rate=grade=>{if(!valid()||!state.completed||String(state.grammar[exercise.id]||'')!==answer||state.grammarRatings[exercise.id]?.answer===answer)return;state.grammarRatings[exercise.id]={grade,answer};review(rewardMeta(exercise),grade,normalizeAnswer(answer));save();render();};actions.append(button('Noch üben',()=>rate('again'),'button again'),button('Übersetzung passt nach dem Vergleich',()=>rate('good'),'button good'));feedback.append(make('p','Vergleiche Personen, Handlung und Zeitverhältnis selbst. Sinngleiche Übersetzungen sind möglich.','field-help'),actions);}
    }
   }}
   if(state.completed){
    for(const [t,label]of separate?[[text,'Übersetzungstext: mögliche Übersetzung'],[itText,'IT-Text: mögliche Übersetzung']]:[[text,'Mögliche Übersetzung vergleichen']]){
     const details=make('details');details.append(make('summary',label));const sentences=t.analysisSentences.filter(s=>s.translation);
     if(sentences.length){for(const [i,s]of sentences.entries())details.append(make('h4','Satz '+(i+1)),make('p',plain(s.translation)));}
     else if(t.translation)details.append(make('p',plain(t.translation)));
     else details.append(make('p','Zu diesem Text ist keine Vergleichsübersetzung hinterlegt. Besprich deinen Entwurf im Unterricht oder vergleiche mit deinen Unterlagen.'));
     comparison.append(details);
    }
   }
  }
  box.dispose=()=>{if(disposed)return;persistWidgets();disposed=true;for(const item of widgets.values())item.observer?.disconnect();if(current===box)current=null;};
  // Capture stale detached controls before their workshop handlers can save.
  for(const type of ['click','input','change','submit'])box.addEventListener(type,event=>{if(valid())return;event.preventDefault();event.stopImmediatePropagation();},true);
  current=box;render();savedStatus.textContent=storageOK?'Dein Entwurf wird für dein Konto auf diesem Gerät gespeichert.':'Der Browser kann Entwürfe derzeit nicht dauerhaft speichern.';
  return box;
 }
 window.DiscoTextStudy={create,prepareText};
 window.addEventListener('disco:logout',()=>{if(!current)return;const box=current;box.dispose();box.replaceChildren(make('p','Melde dich an, um deinen Entwurf weiterzubearbeiten.','panel'));});
})();
