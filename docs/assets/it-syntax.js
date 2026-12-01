/* Colour marking with separate units for nested and overlapping constructions. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoITSyntax=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const colours={HS:['#e4f0ff','#2466a5'],GS:['#fff0d4','#9a6208'],sK:['#f0e5ff','#8250aa']};
 function checkUnit(units,unit,chosen){
  const expected=new Set(unit.tokenIndexes),actual=new Set(chosen||[]);
  if([...expected].some(i=>!actual.has(i)))return false;
  const descendants=[];function visit(id){for(const child of units.filter(u=>u.parentId===id)){descendants.push(child);visit(child.id);}}visit(unit.id);
  const allowed=new Set([...expected,...descendants.flatMap(u=>u.tokenIndexes)]);
  if([...actual].some(i=>!allowed.has(i)))return false;
  // An embedded group may be included in full, never as a fragment.
  return descendants.every(child=>!child.tokenIndexes.some(i=>actual.has(i)&&!expected.has(i))||child.tokenIndexes.every(i=>actual.has(i)));
 }
 function render({exercise,container,onGrade,onRetry,onNext,nextLabel}){
  const data=exercise.syntaxMarking,APP=window.Disco,make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;},button=(text,action,cls='button secondary')=>{const b=make('button',text,cls);b.type='button';b.onclick=action;return b;};
  const section=make('section',null,'panel it-syntax'),intro=make('details',null,'it-guide');intro.append(make('summary','HS, GS und sK kurz erklärt'),make('p','HS = Hauptsatz: eine selbstständige Aussage mit finitem Prädikat. GS = Gliedsatz: eine abhängige Aussage, etwa mit qui, cum oder ut. Eine finite Verbform zeigt Person und Zahl, zum Beispiel venit: er oder sie kommt.'),make('p','sK = satzwertige Konstruktion: eine zusätzliche Aussage ohne eigene finite Verbform, etwa AcI, NcI, Partizipialkonstruktion oder eine erweiterte nd-Gruppe. Ein Gerundium nennt eine Tätigkeit; ein Gerundiv gehört zu einem Nomen. Mit esse gehört das Gerundiv zum Prädikat: Liber legendus est = Das Buch muss gelesen werden. Das ist keine zusätzliche sK.'));
  section.append(make('h3','Diesen Satz gliedern'),make('p',data.prompt,'intro'),intro,make('p','Wähle zuerst eine Gruppe und tippe dann ihre Wörter an. Erneutes Antippen entfernt eine Markierung. Ein Bezugswort kann zu zwei Gruppen gehören.','field-help'));
  let checked=false,showModel=false;
  const states=[],counts={HS:0,GS:0,sK:0};
  for(const [si,sentence]of data.sentences.entries()){
   const box=make('section',null,'it-mark-sentence'),tools=make('div',null,'it-syntax-tools'),latin=make('p',null,'it-mark-latin'),status=make('p',null,'field-help'),marks=Object.fromEntries(sentence.units.map(u=>[u.id,new Set()])),labels={};let active=sentence.units[0].id;
   for(const unit of sentence.units){labels[unit.id]=unit.role+' '+(++counts[unit.role]);const b=button(labels[unit.id],()=>{active=unit.id;paint();},'it-unit-tool');b.dataset.unitId=unit.id;b.style.setProperty('--unit-soft',colours[unit.role][0]);b.style.setProperty('--unit-ink',colours[unit.role][1]);tools.append(b);}
   const tokens=[];let cursor=0;
   for(const token of sentence.tokens){latin.append(document.createTextNode(sentence.latin.slice(cursor,token.start)));const b=button(token.text,()=>{if(checked)return;const set=marks[active];set.has(token.index)?set.delete(token.index):set.add(token.index);paint();},'it-mark-token');b.dataset.tokenIndex=token.index;b.dataset.sentenceIndex=si;tokens.push(b);latin.append(b);cursor=token.end;}latin.append(document.createTextNode(sentence.latin.slice(cursor)));
   function paint(){
    for(const b of tools.children)b.setAttribute('aria-pressed',String(b.dataset.unitId===active));
    for(const [index,b]of tokens.entries()){const units=sentence.units.filter(u=>showModel?u.tokenIndexes.includes(index):marks[u.id].has(index)),shades=[...new Set(units.map(u=>colours[u.role][1]))];b.style.background=units.length?colours[units[0].role][0]:'';b.style.boxShadow=shades.map((c,i)=>`inset 0 -${(i+1)*3}px ${c}`).join(',');b.setAttribute('aria-pressed',String(showModel?sentence.units.find(u=>u.id===active).tokenIndexes.includes(index):marks[active].has(index)));b.setAttribute('aria-label',sentence.tokens[index].text+(units.length?' · '+units.map(u=>labels[u.id]).join(', '):'')+' · '+labels[active]+' markieren');}
    status.textContent=sentence.units.map(u=>labels[u.id]+': '+(marks[u.id].size||'noch keine')+' Wörter').join(' · ');
   }
   box.append(make('p','Satz '+(si+1),'eyebrow'),tools,latin,button('Markierungen in diesem Satz löschen',()=>{if(checked)return;for(const set of Object.values(marks))set.clear();paint();},'text-button'),status);section.append(box);states.push({sentence,marks,labels,paint});paint();
  }
  const check=button('Markierungen prüfen',()=>{
   if(checked)return;if(!states.some(s=>Object.values(s.marks).some(set=>set.size))){APP.toast('Markiere zuerst Wörter im angegebenen Satz.');return;}checked=true;
   const allCorrect=states.every(s=>s.sentence.units.every(u=>checkUnit(s.sentence.units,u,s.marks[u.id])));onGrade(allCorrect?'good':'again');check.hidden=true;
   const feedback=make('section',null,'practice-feedback');feedback.setAttribute('aria-live','polite');feedback.append(make('h3',allCorrect?'Die Markierungen passen.':'Vergleiche deine Markierungen mit der Lösung.'));
   for(const s of states){for(const u of s.sentence.units){const ok=checkUnit(s.sentence.units,u,s.marks[u.id]),row=make('section',null,'it-field-solution');row.append(make('h4',s.labels[u.id]+(u.subtype?' · '+u.subtype:'')),make('p',u.latin||u.tokenIndexes.map(i=>s.sentence.tokens[i].text).join(' '),'latin'),make('p',ok?'Richtig markiert.':'Hier fehlt ein Wort oder eine Markierung gehört zu einer anderen Gruppe.',ok?'answer-correct':'answer-review'),make('p',u.explanation));if(u.translation)row.append(make('p','Bedeutung: '+u.translation));feedback.append(row);}const tr=make('details');tr.append(make('summary','Satzübersetzung'),make('p',s.sentence.translation));feedback.append(tr);}
   const model=button('Lösungsfarben im Satz zeigen',()=>{showModel=!showModel;model.textContent=showModel?'Meine Markierungen zeigen':'Lösungsfarben im Satz zeigen';for(const s of states)s.paint();});feedback.append(model,make('p',exercise.explanation,'field-help'),button(nextLabel||'Weitere Übungen',onNext,'button primary'),button('Noch einmal markieren',onRetry));section.append(feedback);feedback.scrollIntoView({block:'start',behavior:'smooth'});
  },'button primary');section.append(check);container.append(section);
 }
 return {checkUnit,render};
});
