/* Release notes are acknowledged separately for each account and release. */
(()=>{'use strict';
const RELEASE='2026-12-03',TITLE='Neu bei Disco',KEY='disco:whats-new:';
const notes=[
 ['Freunde finden und Karten tauschen','Suche Lernende und Lehrkräfte unter „Profile & Freunde“. Mit „Karten ansehen“ siehst du die sichtbaren Karten eines Profils. Zum Tauschen braucht ihr eine bestätigte Freundschaft. Dafür werden keine Beats verwendet.','Freunde finden','social'],
 ['Karten übersichtlich sammeln','Öffne Karten einzeln oder alle auf einmal. Sortiere nach Seltenheit oder Datum und blende Karten aus, die du gerade nicht zeigen möchtest.','Meine Karten','cards'],
 ['Dein Deck und Mythen-Duelle','Tippe Bildkarten für dein Deck an und entferne sie mit dem X. Spiele gegen bestätigte Freunde oder den Computer und lerne dabei die Geschichten und Fähigkeiten der Figuren kennen.','Deck zusammenstellen','deck'],
 ['Stammformen und Wiederholen','Unter Grammatik kannst du Stammformen selbst eingeben und prüfen. Die Lernzähler für fällige und schwierige Karten starten direkt die passende Wiederholungsrunde.','Stammformen üben','stem-forms'],
 ['Satzbau und IT-Training','Markiere Sätze der verfügbaren Texte farbig und vergleiche sie mit der Lösung. Auch Präfixe und Suffixe kannst du zu den Texten üben.','IT-Training öffnen','it'],
 ['Ausstattung und Helfer','Kopfschmuck, Brillen, Kopfhörer und Halsschmuck sind auch mit den Kostümen neu angepasst. Der kleine Dino hilft dir jetzt auch bei Fragen zu Deck, Duellen und Kartentausch.','Zum Disco-Club','club']
];
let owner='',dialog=null,dialogOwner='',pending=false,timer,closingForAccount=false;
const seenInSession=new Set(),current=()=>String(window.DiscoCloud?.user?.id||'');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const storageKey=id=>KEY+id+':'+RELEASE;
function seen(id){if(seenInSession.has(id))return true;try{return localStorage.getItem(storageKey(id))==='seen';}catch{return false;}}
function acknowledge(id){if(!id)return;seenInSession.add(id);try{localStorage.setItem(storageKey(id),'seen');}catch{}}
function dismiss(){if(!dialog?.open)return;acknowledge(dialogOwner);pending=false;dialog.close();}
function go(target){dismiss();if(target==='deck')window.DiscoBattles?.openDeck();else if(target==='stem-forms'){window.Disco?.showView('grammar');window.DiscoStemForms?.open();}else window.Disco?.showView(target);}
function makeDialog(){
 const d=el('dialog',undefined,'whats-new-dialog');d.id='whats-new-dialog';d.setAttribute('aria-labelledby','whats-new-title');
 const header=el('div',undefined,'whats-new-header'),titles=el('div'),date=el('p','Update vom 3. Dezember 2026','eyebrow'),h=el('h2',TITLE);h.id='whats-new-title';h.tabIndex=-1;titles.append(date,h);
 const close=el('button','Schließen','button secondary');close.type='button';close.onclick=dismiss;header.append(titles,close);
 const intro=el('p','Das kannst du seit gestern ausprobieren.','whats-new-intro'),grid=el('div',undefined,'whats-new-grid');
 for(const [title,text,label,target]of notes){const card=el('section',undefined,'whats-new-item');card.append(el('h3',title),el('p',text));const b=el('button',label,'button '+(target==='social'?'primary':'secondary'));b.type='button';b.onclick=()=>go(target);card.append(b);grid.append(card);}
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
