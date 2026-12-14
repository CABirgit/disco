/* First-start guide for new learning accounts, separate from release notes. */
(()=>{'use strict';
const VERSION=1,KEY='disco:welcome-tour:',mirSteps=[
 {title:'Mit MIR und deinem Lernstoff starten',text:'Unter Lernen ist „MIR“ bereits ausgewählt. Wähle die Lektionen, die ihr gerade im Unterricht behandelt, und übe Vokabeln. Überlege deine Antwort, bevor du die Lösung aufdeckst. Bewerte danach ehrlich mit „Gewusst“ oder „Noch üben“.',tip:'Wähle nur Stoff, den ihr schon kennengelernt habt. Karten mit „Noch üben“ kommen in derselben Runde wieder.',label:'Lernen öffnen',view:'home'},
 {title:'Zeiten und Stammformen festigen',text:'Unter Grammatik findest du Erklärungen und Übungen zu den Zeiten im Aktiv und Passiv. Wähle das Thema, das ihr gerade behandelt. Mit „Stammformen üben“ trägst du Formen selbst ein und bekommst nach „Formen prüfen“ Rückmeldung.',tip:'Über „Übungsschularbeit zusammenstellen“ kannst du Übersetzung und Grammatik für die 5. oder 6. Klasse üben. Wähle Buch, Lektionen und Themen passend zu eurem Lernstoff.',label:'Grammatik öffnen',view:'grammar'},
 {title:'Mit dem MIR-Grundband übersetzen',text:'Unter Übersetzungstipps wählst du bei Schulbuch „MIR 5–6“ (MIR-Grundband), dann eure Unterrichtslektion und einen Text. Markiere Satzteile farbig und nutze die Wort- und Grammatikhilfen.',tip:'Schreibe zuerst deinen eigenen Übersetzungsversuch und vergleiche ihn danach mit der Vorlage.',label:'Übersetzungstipps öffnen',view:'reading'},
 {title:'Wiederholen und Hilfe finden',text:'Die Lernzähler unter Lernen öffnen passende Wiederholungen, sobald du Karten bearbeitet hast. Dein kleiner Dino hilft dir bei Latein und bei den Funktionen. Unter „So funktioniert’s“ findest du diesen Rundgang und die Anleitung „Disco aufs Handy“. Die Handyanleitung steht auch auf der Anmeldeseite.',tip:'Spiele und Quiz sind Extras. Beim Lernen sammelst du Beats und Karten; im Disco-Club gestaltest du deinen Avatar.',label:'Hilfe öffnen',view:'help'}
];
const artesSteps=[
 {title:'Mit Artes und deiner Lektion starten',text:'Unter Lernen ist „Artes“ bereits ausgewählt. Wähle eine Lektion, die ihr schon im Unterricht behandelt habt, und den Lernbereich Vokabeln. Eine kurze Runde mit 10 Karten reicht für den Anfang.',tip:'Stelle „Lernkarten pro Runde“ auf 10 und wähle „Lernrunde starten“.',label:'Lernen öffnen',view:'home'},
 {title:'Erst überlegen, dann ehrlich bewerten',text:'Starte eine Lernrunde und überlege deine Antwort, bevor du die Lösung aufdeckst. Wähle danach „Gewusst“ oder „Noch üben“, je nachdem, ob du die Antwort selbst gewusst hast.',tip:'„Noch üben“ ist in Ordnung. Diese Karten kommen in derselben Runde wieder.',label:'Lernrunde vorbereiten',view:'home'},
 {title:'Grammatik und Übersetzen üben',text:'Für den ersten Einstieg genügt die Vokabelrunde. Später findest du unter Grammatik Erklärungen und Übungen. Unter Übersetzungstipps wählst du bei Schulbuch „Artes“, dann Lektion und Text.',tip:'Notiere dir Fragen oder unklare Wörter für die nächste gemeinsame Stunde.',label:'Übersetzungstipps öffnen',view:'reading'},
 {title:'Wiederholen und Hilfe finden',text:'Die Lernzähler unter Lernen öffnen passende Wiederholungen, sobald du Karten bearbeitet hast. Dein kleiner Dino hilft dir bei Latein und bei den Funktionen. Unter „So funktioniert’s“ findest du diesen Rundgang und die Anleitung „Disco aufs Handy“. Die Handyanleitung steht auch auf der Anmeldeseite.',tip:'Später kannst du Kulturkunde, Spiele und Quiz ausprobieren. Beim Lernen sammelst du Beats und Karten. Im Disco-Club gestaltest du deinen Avatar.',label:'Hilfe öffnen',view:'help'}
];
let steps=mirSteps,startView='home',dialog=null,owner='',dialogOwner='',step=0,pending=false,timer,epoch=0;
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
 const artes=window.Disco?.getFullState?.()?.book==='Artes';steps=artes?artesSteps:mirSteps;startView='home';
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
