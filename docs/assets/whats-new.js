/* Release notes are acknowledged separately for each account and release. */
(()=>{'use strict';
const RELEASE='2026-12-05',TITLE='Neu bei Disco',KEY='disco:whats-new:';
const notes=[
 ['Probeschularbeiten zusammenstellen','Wähle für die 5. und 6. Klasse dein Buch, die Lektionen und Grammatikthemen. In der Lektürephase übst du mit Übersetzung und IT-Aufgaben. Einstündig sind es insgesamt höchstens 100 Wörter. Nach Abschluss deiner Bearbeitung öffnest du die Vergleichslösungen.','Probeschularbeit erstellen','exam'],
 ['Satzwertige Konstruktionen wiederholen','Erkenne PC, Ablativus absolutus und AcI in kurzen Übungssätzen und übe ihre Übersetzung. Erklärungen und Beispiele zeigen dir die nötigen Schritte. Vergleiche deine Übersetzung anschließend mit einer Musterlösung.','Konstruktionen wiederholen','constructions']
];

let owner='',dialog=null,dialogOwner='',pending=false,timer,closingForAccount=false;
const seenInSession=new Set(),current=()=>String(window.DiscoCloud?.user?.id||'');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const storageKey=id=>KEY+id+':'+RELEASE;
function seen(id){if(seenInSession.has(id))return true;try{return localStorage.getItem(storageKey(id))==='seen';}catch{return false;}}
function acknowledge(id){if(!id)return;seenInSession.add(id);try{localStorage.setItem(storageKey(id),'seen');}catch{}}
function dismiss(){if(!dialog?.open)return;acknowledge(dialogOwner);pending=false;dialog.close();}
function go(target){dismiss();if(target==='exam')window.DiscoIT?.openRandom();else if(target==='constructions')window.DiscoIT?.openConstructions(['pc','ablabs','aci']);else if(target==='deck')window.DiscoBattles?.openDeck();else if(target==='stem-forms'){window.Disco?.showView('grammar');window.DiscoStemForms?.open();}else window.Disco?.showView(target);}
function makeDialog(){
 const d=el('dialog',undefined,'whats-new-dialog');d.id='whats-new-dialog';d.setAttribute('aria-labelledby','whats-new-title');
 const header=el('div',undefined,'whats-new-header'),titles=el('div'),date=el('p','Update vom 5. Dezember 2026','eyebrow'),h=el('h2',TITLE);h.id='whats-new-title';h.tabIndex=-1;titles.append(date,h);
 const close=el('button','Schließen','button secondary');close.type='button';close.onclick=dismiss;header.append(titles,close);
 const intro=el('p','Bereite dich mit Probeschularbeiten vor und wiederhole satzwertige Konstruktionen.','whats-new-intro'),grid=el('div',undefined,'whats-new-grid');
 for(const [title,text,label,target]of notes){const card=el('section',undefined,'whats-new-item');card.append(el('h3',title),el('p',text));const b=el('button',label,'button '+(target==='exam'?'primary':'secondary'));b.type='button';b.onclick=()=>go(target);card.append(b);grid.append(card);}
 const footer=el('div',undefined,'whats-new-footer'),done=el('button','Alles klar','button primary');done.type='button';done.onclick=dismiss;footer.append(el('p','Du findest diese Info später unter „Was ist neu?“ wieder.','field-help'),done);
 d.append(header,intro,grid,footer);d.addEventListener('cancel',e=>{e.preventDefault();dismiss();});d.addEventListener('close',()=>{if(!closingForAccount&&dialogOwner===current()){acknowledge(dialogOwner);pending=false;}dialogOwner='';});document.body.append(d);return d;
}
function open(manual=false){
 if(!current()||document.getElementById('private-app')?.hidden)return false;
 if(document.querySelector('dialog[open]'))return false;
 if(!manual&&(!pending||document.body.dataset.view!=='home'))return false;
 dialog=dialog||makeDialog();dialogOwner=current();pending=false;dialog.showModal();document.getElementById('whats-new-title').focus();return true;
}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>open(false),150);}
function account(){const id=current();if(id!==owner){closingForAccount=true;if(dialog?.open)dialog.close();closingForAccount=false;dialogOwner='';owner=id;}if(id&&window.DiscoCloud?.user?.needsWelcomeTour===true){acknowledge(id);pending=false;}else pending=!!id&&!seen(id);if(pending)schedule();}
document.addEventListener('click',e=>{if(e.target.closest('[data-whats-new]'))open(true);});
document.addEventListener('close',()=>{if(pending)schedule();},true);
window.addEventListener('disco:login',account);window.addEventListener('disco:logout',()=>{clearTimeout(timer);closingForAccount=true;dialog?.close();closingForAccount=false;dialogOwner='';owner='';pending=false;});
window.addEventListener('disco:view',()=>{if(pending)schedule();});
window.DiscoWhatsNew={open:()=>open(true),release:RELEASE};
if(current())account();
})();
