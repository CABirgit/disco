/* The sidebar logo opens a larger hatching animation. */
(()=>{'use strict';
 const launch=document.getElementById('brand-hatch');if(!launch)return;
 const dialog=document.createElement('dialog');dialog.className='logo-hatch-dialog';dialog.setAttribute('aria-label','Discodocus schlüpft');
 const close=document.createElement('button');close.type='button';close.className='button secondary logo-hatch-close';close.textContent='Schließen';close.onclick=()=>dialog.close();
 const scene=document.createElement('div');scene.className='logo-hatch-scene';
 const start=document.createElement('img');start.className='logo-hatch-start';start.src='assets/discodocus-hatching-transparent-v3.png';start.alt='';
 const egg=document.createElement('img');egg.className='logo-hatch-egg';egg.src='assets/disco-ball.svg';egg.alt='';
 const baby=document.createElement('img');baby.className='logo-hatch-baby';baby.src='assets/discodocus-hatching-transparent-v3.png';baby.alt='Discodocus schlüpft mit seinen Rollschuhen aus der Discokugel';
 const crack=document.createElementNS('http://www.w3.org/2000/svg','svg');crack.setAttribute('viewBox','0 0 100 100');crack.setAttribute('aria-hidden','true');crack.classList.add('logo-hatch-crack');crack.innerHTML='<path d="M18 45 30 54 40 43 51 56 63 44 74 53 84 46" fill="none" stroke="#f6f7ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
 scene.append(start,egg,crack,baby);const again=document.createElement('button');again.type='button';again.className='button secondary logo-hatch-again';again.textContent='Noch einmal';
 function play(){scene.classList.remove('playing');requestAnimationFrame(()=>requestAnimationFrame(()=>scene.classList.add('playing')));}
 again.onclick=play;dialog.append(close,scene,again);document.body.append(dialog);
 launch.onclick=async()=>{if(document.querySelector('dialog[open]'))return;await Promise.all([start.decode().catch(()=>{}),egg.decode().catch(()=>{}),baby.decode().catch(()=>{})]);dialog.showModal();play();close.focus({preventScroll:true});};
 dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{scene.classList.remove('playing');launch.focus({preventScroll:true});});
})();
