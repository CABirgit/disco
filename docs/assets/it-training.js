/* IT-Training: eindeutige Antworten prüfen, offene Antworten mit Kriterien vergleichen. */
(() => {
  'use strict';
  const APP=window.Disco, DATA=window.DISCO_PRACTICE.it, $=id=>document.getElementById(id);
  const catalogue=$('it-catalogue'), detail=$('it-detail');
  const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ');
  const make=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
  const drafts=new Map(), filters=new Map();
  let selected=null, owner='', graded=false, queue=[];
  const textFor=e=>DATA.texts.find(t=>t.id===e.textId);
  const points=e=>e.maxPoints+' '+(e.maxPoints===1?'Punkt':'Punkte');
  const progress=e=>APP.getState().progress[e.progressId];
  function button(text,action,cls='button secondary'){const node=make('button',text,cls);node.type='button';node.onclick=action;return node;}
  function record(e,grade){if(graded)return;APP.reviewActivity(e,grade);graded=true;}
  function list(){selected=null;detail.hidden=true;$('it-overview').hidden=false;render();}
  function render(){
    catalogue.replaceChildren();const group=$('it-group').value,query=normalize($('it-search').value);let count=0;
    for(const format of DATA.formats){
      const exercises=DATA.exercises.filter(e=>e.formatId===format.id);
      if(group&&format.group!==group||query&&!normalize([format.id,format.title,format.group,format.guide,...exercises.map(e=>e.title+' '+e.prompt+' '+textFor(e)?.title)].join(' ')).includes(query))continue;
      const done=exercises.filter(e=>progress(e)?.reps>0).length,card=button('',()=>openFormat(format.id),'practice-card');card.dataset.formatId=format.id;
      card.append(make('small',format.group),make('h2',format.id+' · '+format.title),make('p',format.guide),make('span',done+' / '+exercises.length+' Übungen bearbeitet · '+new Set(exercises.map(e=>e.textId)).size+' Texte','field-help'));
      catalogue.append(card);count++;
    }
    $('it-count').textContent=count+' von '+DATA.formats.length+' Aufgabenformaten · '+DATA.exercises.length+' Übungen';
  }
  function guide(format){
    const box=make('details',null,'it-guide');box.append(make('summary','So gehst du bei diesem Format vor'),make('p',format.guide));
    if(format.pitfalls){const ul=make('ul');for(const text of Array.isArray(format.pitfalls)?format.pitfalls:[format.pitfalls])ul.append(make('li',text));box.append(ul);}return box;
  }
  function openFormat(id){
    const format=DATA.formats.find(f=>f.id===id);if(!format)return;
    selected={format:id};detail.replaceChildren();detail.hidden=false;$('it-overview').hidden=true;
    detail.append(button('Zu allen Aufgabenformaten',list,'text-button practice-back'));
    const panel=make('section',null,'panel'),heading=make('h2',format.id+' · '+format.title);heading.tabIndex=-1;
    const exercises=DATA.exercises.filter(e=>e.formatId===id),textIds=[...new Set(exercises.map(e=>e.textId))];
    panel.append(make('p',format.group,'eyebrow'),heading,make('p',format.guide,'intro'),make('p',exercises.length+' Übungen auf '+textIds.length+' verschiedenen Textgrundlagen. Jede Übung enthält eine Lösung und eine Erklärung.','field-help'),guide(format));
    const current=filters.get(id)||{text:'',status:''},filterBox=make('div',null,'practice-filters it-format-filters');
    function select(labelText,filterKey,options){
      const label=make('label',labelText),control=make('select');control.dataset.filter=filterKey;control.setAttribute('aria-label',labelText);
      for(const[value,text]of options)control.append(new Option(text,value));control.value=current[filterKey];label.append(control);filterBox.append(label);return control;
    }
    const textFilter=select('Textgrundlage','text',[['','Alle Texte'],...textIds.map(id=>[id,DATA.texts.find(t=>t.id===id).title])]);
    const statusFilter=select('Lernstand','status',[['','Alle Übungen'],['new','Noch nicht bearbeitet'],['again','Noch üben']]);
    const count=make('p',null,'field-help'),choices=make('div',null,'it-exercise-list');count.setAttribute('role','status');
    function update(){
      current.text=textFilter.value;current.status=statusFilter.value;filters.set(id,{...current});
      const matching=exercises.filter(e=>(!current.text||e.textId===current.text)&&(!current.status||(current.status==='new'?!progress(e)?.reps:progress(e)?.lastGrade==='again')));
      queue=matching.map(e=>e.id);choices.replaceChildren();count.textContent=matching.length+' von '+exercises.length+' Übungen';
      for(const e of matching){
        const choice=button('',()=>openExercise(e.id),'it-exercise-choice');choice.dataset.exerciseId=e.id;
        const state=progress(e),status=!state?.reps?'Noch nicht bearbeitet':state.lastGrade==='again'?'Noch üben':'Bearbeitet';
        choice.append(make('strong',e.title),make('span',textFor(e).title+' · '+points(e)+' · '+status));choices.append(choice);
      }
      if(!matching.length)choices.append(make('p','Für diese Auswahl gibt es derzeit keine Übungen. Ändere den Text oder den Lernstand.','it-empty'));
    }
    textFilter.onchange=update;statusFilter.onchange=update;update();panel.append(filterBox,count,choices);detail.append(panel);heading.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
  function textCard(text,kind){
    const section=make('section',null,'panel it-source');section.append(make('p',kind,'eyebrow'),make('h3',text.title));
    if(text.latin){
      const lines=text.lines?.length?text.lines:text.latin.split(/\n+/).filter(Boolean),ol=make('ol',null,'it-latin-lines');for(const line of lines)ol.append(make('li',line));section.append(ol);
      if(text.glossary?.length){const box=make('details'),dl=make('dl',null,'it-glossary');box.append(make('summary','Vokabelangaben'));for(const term of text.glossary)dl.append(make('dt',term.term),make('dd',term.meaning));box.append(dl);section.append(box);}
      section.append(make('p',text.kind||'Disco-Übungstext','field-help'));
    }else for(const paragraph of(text.text||'').split(/\n+/))section.append(make('p',paragraph));
    return section;
  }
  function imageCard(id){
    const illustration=window.DiscoITImages.render(id,DATA.images?.find(image=>image.id===id)),figure=make('figure',null,'it-image');
    figure.innerHTML=illustration.svg;figure.append(make('figcaption',illustration.caption));return figure;
  }
  function openExercise(id){
    const exercise=DATA.exercises.find(e=>e.id===id),format=DATA.formats.find(f=>f.id===exercise?.formatId);if(!exercise||!format)return;
    if(!queue.includes(id))queue=DATA.exercises.filter(e=>e.formatId===format.id).map(e=>e.id);
    selected={format:format.id,exercise:id};graded=false;detail.replaceChildren();detail.hidden=false;$('it-overview').hidden=true;
    detail.append(button('Zurück zu '+format.title,()=>openFormat(format.id),'text-button practice-back'));
    const heading=make('section',null,'panel it-task-heading'),title=make('h2',exercise.title);title.tabIndex=-1;
    heading.append(make('p',format.id+' · '+format.title,'eyebrow'),title,make('p','Übung '+(queue.indexOf(id)+1)+' von '+queue.length+' in deiner Auswahl','field-help'),make('p',exercise.prompt,'intro'),make('p',points(exercise)+(exercise.wordLimit?' · höchstens '+exercise.wordLimit+' Wörter':''),'field-help'),guide(format));detail.append(heading);
    const layout=make('div',null,'it-task-layout'),sources=make('div',null,'it-sources'),text=textFor(exercise),comparison=DATA.comparisonTexts?.find(t=>t.id===exercise.comparisonTextId);
    if(text)sources.append(textCard(text,'Interpretationstext'));if(comparison)sources.append(textCard(comparison,'Vergleichstext'));if(exercise.imageId)sources.append(imageCard(exercise.imageId));
    const form=make('form',null,'panel it-answer-form');form.noValidate=true;const controls=[],saved=drafts.get(id)||{};
    for(const[fieldIndex,field]of exercise.fields.entries()){
      const box=make('fieldset',null,'it-answer-field');box.dataset.fieldId=field.id;box.append(make('legend',field.label));const inputs=[];
      if(['radio','checkboxes'].includes(field.type)){
        for(const optionValue of field.options||[]){
          const option=typeof optionValue==='string'?{id:optionValue,label:optionValue}:optionValue,label=make('label',null,'practice-option'),input=make('input');
          input.type=field.type==='radio'?'radio':'checkbox';input.name=id+'-'+field.id;input.value=option.id;input.checked=field.type==='checkboxes'?(saved[field.id]||[]).includes(option.id):saved[field.id]===option.id;
          label.append(input,document.createTextNode(option.label));box.append(label);inputs.push(input);
        }
      }else{
        const input=make(field.type==='textarea'?'textarea':field.type==='select'?'select':'input');input.id=id+'-'+field.id;input.setAttribute('aria-label',field.label);
        if(field.type==='textarea')input.rows=4;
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
        row.append(make('p',control.field.model));feedback.append(row);for(const input of control.inputs)input.disabled=true;
      }
      if(exercise.modelAnswer)feedback.append(make('h4','Musterlösung'),make('p',exercise.modelAnswer));
      feedback.append(make('h4','Warum diese Lösung passt'),make('p',exercise.explanation));if(exercise.scoringNote)feedback.append(make('p',exercise.scoringNote,'field-help'));
      if(text?.translation){const translation=make('details');translation.append(make('summary','Übersetzung des Übungstextes ansehen'),make('p',text.translation));feedback.append(translation);}
      const nextId=queue[queue.indexOf(id)+1],next=button(nextId?'Nächste Übung mit einem anderen Text':'Weitere Übungen wählen',()=>nextId?openExercise(nextId):openFormat(format.id),'button primary');
      // Beim Satzgefüge können mehrere Übungen denselben Text verwenden.
      if(nextId&&DATA.exercises.find(e=>e.id===nextId)?.textId===exercise.textId)next.textContent='Nächste Übung';
      if(automatic){record(exercise,correct?'good':'again');feedback.append(make('p',correct?'Richtig gelöst und gespeichert.':'Als „Noch üben“ gespeichert. Die Begründung hilft dir beim nächsten Versuch.','field-help'));}
      else{
        next.disabled=true;feedback.append(make('h4','Prüfe deine offene Antwort'));const rubric=make('ul',null,'it-rubric');
        for(const criterion of exercise.rubric||[]){const item=make('li'),label=make('label'),tick=make('input');tick.type='checkbox';label.append(tick,document.createTextNode(criterion));item.append(label);rubric.append(item);}
        feedback.append(rubric,make('p','Prüfe Inhalt und Begründung anhand der Kriterien. Formulierungen dürfen von der Musterlösung abweichen. Bewerte danach selbst, wie sicher deine Antwort ist.','field-help'));
        const ratings=make('div',null,'rating-buttons'),status=make('p',null,'field-help');status.setAttribute('role','status');
        for(const[grade,label]of[['again','Noch üben'],['good','Verstanden']])ratings.append(button(label,()=>{if(graded)return;record(exercise,grade);for(const option of ratings.children)option.disabled=true;status.textContent='Gespeichert.';next.disabled=false;},'button '+(grade==='good'?'good':'again')));
        feedback.append(ratings,status);
      }
      const navigation=make('div',null,'it-next-actions');navigation.append(next,button('Noch einmal bearbeiten',()=>{drafts.delete(id);openExercise(id);}));feedback.append(navigation);feedback.scrollIntoView({block:'start',behavior:'smooth'});
    };
    title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
  for(const group of new Set(DATA.formats.map(f=>f.group)))$('it-group').append(new Option(group,group));
  $('it-group').onchange=render;$('it-search').oninput=render;
  window.DiscoIT={open(){const uid=window.DiscoCloud?.user?.id||'';if(uid!==owner){owner=uid;drafts.clear();filters.clear();queue=[];list();}else if(!selected)render();},openFormat,openExercise};
  window.addEventListener('disco:logout',()=>{owner='';selected=null;graded=false;queue=[];drafts.clear();filters.clear();detail.replaceChildren();detail.hidden=true;$('it-overview').hidden=false;catalogue.replaceChildren();});
})();
