(()=>{'use strict';
 const APP=window.Disco,R=window.DiscoStemFormsRules,DATA=window.DISCO_STEM_FORMS,$=id=>document.getElementById(id);
 if(!APP||!R||!DATA||!$('stem-forms-workshop'))return;
 const fields=['present','perfect','participle_neuter'];
 let active=false,initialized=false,queue=[],index=0,checked=false,results=[],startBeats=0;
 const progress=entry=>APP.getState().progress[entry.progressId];
 const earned=()=>window.DiscoClub.balances(APP.getState().wallet).earned;
 const current=()=>queue[index];
 function close(){active=false;$('stem-forms-workshop').hidden=true;}
 function show(part){for(const id of ['stem-setup','stem-exercise','stem-finish'])$(id).hidden=id!==part;}
 function open(){
  active=true;for(const id of ['grammar-catalogue','grammar-detail','grammar-practice'])$(id).hidden=true;
  $('stem-forms-workshop').hidden=false;
  if(!initialized){const settings=APP.getSettings();$('stem-book').value=settings.book;$('stem-lessons').value=settings.lessons?.join(',')||'alle';initialized=true;}
  if(!queue.length){show('stem-setup');updateCount();}
 }
 function pool(){
  const book=$('stem-book').value,max=book==='MIR'?30:28,lessons=R.parseLessons($('stem-lessons').value,max),mode=$('stem-mode').value,now=Date.now();
  return DATA.entries.filter(entry=>entry.book===book&&lessons.includes(entry.lesson)&&(mode!=='difficult'||progress(entry)?.difficult||progress(entry)?.due<=now));
 }
 function updateCount(){
  try{const entries=pool(),known=entries.filter(entry=>progress(entry)?.lastGrade==='good').length;$('stem-available').textContent=entries.length+' Verbnotizen · '+known+' zuletzt richtig gelöst';$('stem-start').disabled=!entries.length;$('stem-setup-status').textContent=entries.length?'':'Zu dieser Auswahl gibt es keine passenden Verbnotizen.';}
  catch(error){$('stem-available').textContent='';$('stem-setup-status').textContent=error.message;$('stem-start').disabled=true;}
 }
 function start(entries){
  const count=+$('stem-count').value;queue=R.shuffle(entries).slice(0,count||entries.length);index=0;results=[];startBeats=earned();
  if(!queue.length)return;show('stem-exercise');render();
 }
 function render(){
  const entry=current();checked=false;
  $('stem-round-counter').textContent='Verb '+(index+1)+' von '+queue.length+' · '+entry.book+' · Lektion '+entry.lesson;
  $('stem-infinitive').textContent=entry.infinitive;
  $('stem-fields').replaceChildren();$('stem-feedback').replaceChildren();$('stem-feedback').hidden=true;$('stem-check').hidden=false;$('stem-next').hidden=true;
  for(const key of fields){
   if(!entry.forms[key])continue;
   const wrap=document.createElement('div');wrap.className='stem-form-field';
   const label=document.createElement('label');label.className='field-label';label.htmlFor='stem-answer-'+key;label.textContent=R.label(key,entry.impersonal);
   const input=document.createElement('input');input.id=label.htmlFor;input.name=key;input.type='text';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.required=true;input.setAttribute('aria-describedby','stem-input-help');input.maxLength=100;
   wrap.append(label,input);$('stem-fields').append(wrap);
  }
  $('stem-next').textContent=index+1===queue.length?'Runde abschließen':'Nächstes Verb';
  $('stem-fields').querySelector('input')?.focus({preventScroll:true});
 }
 function check(event){
  event.preventDefault();if(checked)return;
  const entry=current();if(!entry)return;
  const inputs=[...$('stem-fields').querySelectorAll('input')];
  if(inputs.some(input=>!input.value.trim())){inputs.find(input=>!input.value.trim()).focus();return;}
  checked=true;let correct=0;
  for(const input of inputs){
   const key=input.name,good=R.check(input.value,entry.forms[key]);correct+=Number(good);input.readOnly=true;input.setAttribute('aria-invalid',String(!good));
   const result=document.createElement('div');result.className='stem-field-result '+(good?'correct':'incorrect');result.id='stem-result-'+key;
   const title=document.createElement('strong');title.textContent=(good?'Richtig: ':'Noch üben: ')+entry.forms[key];
   const explanation=document.createElement('p');explanation.textContent=R.explanation(key,entry);result.append(title,explanation);input.parentElement.append(result);input.setAttribute('aria-describedby',result.id);
  }
  const all=correct===inputs.length;results.push({entry,correct:all});
  const status=document.createElement('p');status.className='stem-check-result';status.textContent=all?'Alle Formen stimmen.':correct+' von '+inputs.length+' Formen stimmen.';
  const meaning=document.createElement('p');meaning.className='quiet';meaning.textContent='Bedeutung des Vokabeleintrags: '+entry.meaning;
  $('stem-feedback').append(status,meaning);
  const absent=fields.filter(key=>!entry.forms[key]);
  if(absent.length){const note=document.createElement('p');note.className='field-help';note.textContent='Für dieses Verb ist '+absent.map(key=>R.label(key,entry.impersonal)).join(' und ')+' nicht als eigene Lernform hinterlegt. Deshalb wurde diese Form nicht abgefragt.';$('stem-feedback').append(note);}
  APP.reviewActivity(entry,all?'good':'again');
  $('stem-feedback').hidden=false;$('stem-check').hidden=true;$('stem-next').hidden=false;$('stem-next').focus({preventScroll:true});
 }
 function finish(){
  show('stem-finish');const known=results.filter(result=>result.correct).length;
  $('stem-finish-summary').textContent=known+' von '+queue.length+' Verben vollständig richtig · '+Math.max(0,earned()-startBeats)+' Beats in dieser Runde';
  $('stem-repeat-errors').hidden=known===queue.length;
 }
 function next(){if(!checked)return;if(++index>=queue.length)finish();else render();}
 function setup(){queue=[];show('stem-setup');updateCount();}
 $('stem-open').onclick=open;
 $('stem-back').onclick=()=>{close();window.DiscoGrammar.showList();};
 $('stem-config-form').onsubmit=event=>{event.preventDefault();try{start(pool());}catch(error){$('stem-setup-status').textContent=error.message;}};
 for(const id of ['stem-book','stem-lessons','stem-mode'])$(id).addEventListener('change',updateCount);
 $('stem-lessons').addEventListener('input',updateCount);
 $('stem-all-lessons').onclick=()=>{$('stem-lessons').value='alle';updateCount();};
 $('stem-answer-form').onsubmit=check;$('stem-next').onclick=next;$('stem-change-selection').onclick=setup;
 $('stem-new-round').onclick=()=>start(pool());
 $('stem-repeat-errors').onclick=()=>start(results.filter(result=>!result.correct).map(result=>result.entry));
 $('stem-finish-selection').onclick=setup;
 window.DiscoStemForms={open,close,isOpen:()=>active,helpContext:()=>active?{topicId:'stammformen',task:current()?.infinitive||'Stammformencheck',hint:checked&&current()?Object.values(current().forms).join(' · '):null}:null};
 window.addEventListener('disco:logout',()=>{close();initialized=false;queue=[];results=[];index=0;});
})();
