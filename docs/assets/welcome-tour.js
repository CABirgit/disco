/* First-start guide for new learning accounts, separate from release notes. */
(()=>{'use strict';
const VERSION=1,KEY='disco:welcome-tour:',mirSteps=[
 {title:'Grammatik verstehen und anwenden',text:'Unter Grammatik suchst du dein Thema, liest die Erklärung und startest die Übungen. Mit „Stammformen üben“ ergänzt du Formen selbst und bekommst nach „Formen prüfen“ Rückmeldung.',tip:'Du kannst mit dem Thema anfangen, das ihr gerade im Unterricht behandelt.',label:'Grammatik öffnen',view:'grammar'},
 {title:'IT-Aufgaben zu einem Text üben',text:'Im IT-Training steigst du über „Text auswählen“ oder „Format auswählen“ ein. Löse die Aufgabe zuerst selbst und vergleiche danach mit Musterlösung, Erklärung und Kriterien.',tip:'Für MIR 7: Textsammlung „Medias in res · Originaltexte“, dann Band „Medias in res 7“.',label:'IT-Training öffnen',view:'it'},
 {title:'Satz für Satz übersetzen',text:'Unter Übersetzungstipps wählst du Buch, Lektion und Text. Markiere Satzteile farbig, nutze Wort- und Grammatikhilfen und vergleiche deine Übersetzung mit der Vorlage.',tip:'Bei „Schulbuch“ stehen MIR 7 und MIR 8 als eigene Auswahlen. „MIR“ auf der Lernstartseite und im Stammformencheck ist der Grundband.',label:'Übersetzungstipps öffnen',view:'reading'},
 {title:'Danach weiterentdecken',text:'Unter Lernen übst du Vokabeln und Formen; die Lernzähler starten passende Wiederholungen. Kulturkunde, Lateinspiele und Quiz bieten weitere Übungen. Beim Lernen sammelst du Beats und Karten: Im Disco-Club gestaltest du deinen Avatar, unter Sammelkarten findest du Mythen-Duelle und unter Profile & Freunde andere Lernende.',tip:'Den Rundgang findest du später unter „So funktioniert’s“ wieder. Dein kleiner Dino hilft dir bei Latein und bei den Funktionen.',label:'Sammelkarten ansehen',view:'cards'}
];
const artesSteps=[
 {title:'Mit Artes und deiner Lektion starten',text:'Unter Lernen ist „Artes“ bereits ausgewählt. Wähle die Lektion, die ihr gerade im Unterricht behandelt. Für den Anfang kannst du im Lernbereich Vokabeln üben.',tip:'Wähle nur Lektionen und Lernbereiche, die ihr schon kennengelernt habt.',label:'Lernen öffnen',view:'home'},
 {title:'Erst überlegen, dann ehrlich bewerten',text:'Starte eine Lernrunde und überlege deine Antwort, bevor du die Lösung aufdeckst. Wähle danach „Gewusst“ oder „Noch üben“, je nachdem, ob du die Antwort selbst gewusst hast.',tip:'Karten mit „Noch üben“ kommen in derselben Runde wieder. Du musst beim ersten Versuch noch nicht alles können.',label:'Lernrunde vorbereiten',view:'home'},
 {title:'Grammatik und Übersetzen üben',text:'Unter Grammatik findest du Erklärungen und Übungen zum aktuellen Unterrichtsthema. Unter Übersetzungstipps wählst du bei Schulbuch „Artes“, dann Lektion und Text. Die Satzteile und Worthilfen helfen dir beim Übersetzen.',tip:'Schreibe zuerst deinen eigenen Übersetzungsversuch und vergleiche ihn danach mit der Vorlage.',label:'Übersetzungstipps öffnen',view:'reading'},
 {title:'Wiederholen und Hilfe finden',text:'Die Lernzähler unter Lernen öffnen passende Wiederholungen, sobald du Karten bearbeitet hast. Dein kleiner Dino hilft dir bei Latein und bei den Funktionen. Unter „So funktioniert’s“ findest du Anleitungen und diesen Rundgang.',tip:'Später kannst du Kulturkunde, Spiele und Quiz ausprobieren. Beim Lernen sammelst du Beats und Karten. Im Disco-Club gestaltest du deinen Avatar.',label:'Hilfe öffnen',view:'help'}
];
let steps=mirSteps,startView='grammar',dialog=null,owner='',dialogOwner='',step=0,pending=false,timer,epoch=0;
const current=()=>String(window.DiscoCloud?.user?.id||''),sessionDismissed=new Set(),doneHere=new Set();
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,run,cls='button secondary')=>{const b=el('button',text,cls);b.type='button';b.onclick=run;return b;};
const key=id=>KEY+id+':'+VERSION;
function locallyDone(id){if(doneHere.has(id))return true;try{return localStorage.getItem(key(id))==='done';}catch{return false;}}
function remember(id){doneHere.add(id);try{localStorage.setItem(key(id),'done');}catch{}}
async function syncDone(id){if(current()!==id||!window.DiscoCloud?.user?.needsWelcomeTour)return;try{await window.DiscoCloud.completeWelcomeTour();}catch{/* The local acknowledgement is retried when this account is online again. */}}
function later(){if(!dialog?.open)return;sessionDismissed.add(dialogOwner);pending=false;dialog.close();}
function finish(view=startView){const id=current();if(!id||dialogOwner!==id)return;remember(id);pending=false;dialog.close();syncDone(id);window.Disco?.showView(view);}
function render(){
 const data=steps[step];dialog.replaceChildren();
 const head=el('div',undefined,'welcome-tour-head'),titles=el('div');titles.append(el('p','WILLKOMMEN BEI DISCO','eyebrow'),el('h2','Dein kurzer Rundgang'));head.append(titles,button('Später',later));dialog.append(head);
 const progress=el('p',(step+1)+' von '+steps.length,'welcome-tour-count');progress.setAttribute('aria-live','polite');
 const h=el('h3',data.title);h.id='welcome-tour-title';h.tabIndex=-1;dialog.setAttribute('aria-labelledby',h.id);
 dialog.append(progress,h,el('p',data.text,'welcome-tour-text'),el('p',data.tip,'welcome-tour-tip'));
 const actions=el('div',undefined,'welcome-tour-actions'),back=button('Zurück',()=>{step--;render();});back.disabled=step===0;
 actions.append(back,button(step===steps.length-1?'Loslegen':'Weiter',()=>{if(step===steps.length-1)finish();else{step++;render();}},'button primary'));
 dialog.append(actions,button(data.label,()=>finish(data.view),'text-button welcome-tour-open'));
 if(dialog.open)h.focus({preventScroll:true});
}
function open(manual=false){
 if(!current()||document.getElementById('private-app')?.hidden||document.querySelector('dialog[open]'))return false;
 if(!manual&&(!pending||document.body.dataset.view!=='home'))return false;
 const artes=window.Disco?.getFullState?.()?.book==='Artes';steps=artes?artesSteps:mirSteps;startView=artes?'home':'grammar';
 dialog=dialog||el('dialog',undefined,'welcome-tour-dialog');
 if(!dialog.isConnected){dialog.id='welcome-tour-dialog';dialog.addEventListener('cancel',e=>{e.preventDefault();later();});document.body.append(dialog);}
 dialogOwner=current();pending=false;step=0;render();dialog.showModal();document.getElementById('welcome-tour-title').focus();return true;
}
function schedule(){clearTimeout(timer);const ticket=epoch;timer=setTimeout(()=>{if(ticket===epoch)open(false);},180);}
function account(){const id=current();if(id!==owner){epoch++;dialog?.close();dialogOwner='';owner=id;}pending=!!id&&window.DiscoCloud?.user?.needsWelcomeTour===true&&!locallyDone(id)&&!sessionDismissed.has(id);if(pending)schedule();else if(id&&locallyDone(id))syncDone(id);}
document.addEventListener('click',e=>{if(e.target.closest('[data-welcome-tour]'))open(true);});
document.addEventListener('close',()=>{if(pending)schedule();},true);
window.addEventListener('disco:login',account);window.addEventListener('disco:logout',()=>{epoch++;clearTimeout(timer);pending=false;dialog?.close();dialogOwner='';owner='';});
window.addEventListener('disco:view',()=>{if(pending)schedule();});window.addEventListener('online',()=>{if(current()&&locallyDone(current()))syncDone(current());});
window.DiscoWelcomeTour={open:()=>open(true),version:VERSION};if(current())account();
})();
