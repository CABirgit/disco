/* One distinctive pose for each main section; the character stays Discodocus. */
(()=>{
 'use strict';
 const poses={home:'wave',progress:'standing',grammar:'grammar',culture:'relaxed',games:'skating',it:'reading',reading:'reading',quiz:'skating',club:'collection',cards:'collection',battles:'skating',social:'relaxed',account:'sitting',help:'question',teacher:'relaxed'};
 for(const[view,pose]of Object.entries(poses)){
  const heading=document.querySelector('#'+view+'-view>.page-heading');if(!heading)continue;
  const host=document.createElement('div');host.className='section-dino';host.dataset.sectionPose=pose;heading.classList.add('has-section-dino');heading.append(host);
 }
 for(const id of ['discodocus-welcome']){const box=document.getElementById(id);if(box){box.querySelector('.dino-welcome-art')?.remove();box.classList.add('dino-text-intro');}}
 const intro=document.querySelector('.dino-help-intro');if(intro){intro.querySelector('.dino-welcome-art')?.remove();intro.classList.add('dino-text-intro');}
 document.querySelector('#quiz-entry .quiz-dino-strip')?.remove();
 const portrait=document.querySelector('.dino-dialog-portrait');if(portrait)portrait.replaceChildren(DiscoDocusArt.create('question'));
 const mount=view=>{const host=document.querySelector('#'+view+'-view .section-dino');if(host&&!host.firstChild)host.append(DiscoDocusArt.create(poses[view],{enter:view==='home'}));};window.addEventListener('disco:view',e=>mount(e.detail));mount(document.body.dataset.view||'home');
 window.DiscoDocusSections={poses};
})();
