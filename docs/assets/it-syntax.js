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
 function render({exercise,text,container,onGrade,onRetry,onNext,nextLabel}){
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;},section=make('section',null,'panel it-syntax'),intro=make('details');intro.append(make('summary','HS, GS und sK kurz erklärt'),make('p','Ein Hauptsatz (HS) enthält eine selbstständige Aussage. Ein Gliedsatz (GS) hängt von einer anderen Aussage ab und hat eine eigene Personalform. Eine satzwertige Konstruktion (sK) enthält eine zusätzliche Aussage im Infinitiv oder Partizip, etwa AcI, NcI, PC oder Ablativus absolutus.'),make('p','Eine erweiterte nd-Gruppe kann ebenfalls eine sK sein. Ein Gerundium bezeichnet eine Tätigkeit; ein Gerundiv gehört zu einem Nomen. Mit esse gehört das Gerundiv zum Prädikat: Liber legendus est = Das Buch muss gelesen werden. Das wird hier nicht als zusätzliche sK abgetrennt.'));
  section.append(make('h3','Sätze gliedern'),make('p','Du kannst jeden Satz des Interpretationstextes bearbeiten. Markiere seine Hauptsätze, Gliedsätze und satzwertigen Konstruktionen und prüfe deine Lösung.','intro'),intro);
  const fallback={analysisSentences:(exercise.syntaxMarking?.sentences||[]).map(s=>({...s,syntax:s}))};section.append(window.DiscoITTextHelp.sentenceList(text||fallback,{onGrade,targetLatin:exercise.syntaxMarking?.sentences?.[0]?.latin}));const next=make('button',nextLabel||'Weitere Übungen','button secondary');next.type='button';next.onclick=onNext;section.append(next);container.append(section);
 }
 return {checkUnit,render};
});
