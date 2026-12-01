/* The approved baby hatches, grows and rolls to the current section's mascot. */
(()=>{'use strict';
 const launch=document.getElementById('brand-hatch');if(!launch)return;let running=false,animations=[],nodes=[],destination=null,ticket=0;
 const image=(src,cls)=>{const n=new Image();n.src=src;n.alt='';n.className=cls;return n;};
 const small=image('assets/discodocus-hatching-transparent-v3.png','logo-flight-baby'),grown=image('assets/discodocus-skating-v2.webp','logo-flight-adult');
 function cancel(){ticket++;for(const animation of animations)animation.cancel();animations=[];for(const node of nodes)node.remove();nodes=[];launch.style.opacity='';if(destination)destination.style.opacity='';destination=null;running=false;launch.removeAttribute('aria-busy');}
 const play=(node,frames,options)=>{const a=node.animate(frames,{fill:'both',...options});animations.push(a);return a.finished;};
 async function hatch(){
  if(running)return;running=true;const mine=++ticket;launch.setAttribute('aria-busy','true');
  try{
   await Promise.all([small.decode().catch(()=>{}),grown.decode().catch(()=>{})]);if(mine!==ticket)return;
   const section=document.querySelector('#'+document.body.dataset.view+'-view .section-dino'),sectionRect=section?.getBoundingClientRect();
   destination=section&&sectionRect.bottom>0&&sectionRect.top<innerHeight?section:document.getElementById('discodocus-launcher');
   const from=launch.getBoundingClientRect(),to=destination?.getBoundingClientRect();if(!to){cancel();return;}
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){destination.animate([{opacity:.3},{opacity:1}],{duration:150});cancel();return;}
   const size=Math.min(280,innerWidth*.58,innerHeight*.44),sx=from.left+from.width/2,sy=from.top+from.height/2,mx=Math.max(size/2+12,Math.min(innerWidth-size/2-12,sx+size*.7)),my=Math.max(size/2+20,Math.min(innerHeight-size/2-20,sy+80));
   const stage=document.createElement('div');stage.className='logo-flight';stage.style.width=stage.style.height=size+'px';stage.append(small.cloneNode());document.body.append(stage);nodes.push(stage);launch.style.opacity='0';destination.style.opacity='0';
   const position=(x,y,scale=1,angle=0)=>`translate(${x-size/2}px,${y-size/2}px) scale(${scale}) rotate(${angle}deg)`;
   await play(stage,[{transform:position(sx,sy,from.width/size),opacity:1},{transform:position(mx,my),opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});
   await play(stage,[{transform:position(mx,my,1,-5)},{transform:position(mx,my,1,5)},{transform:position(mx,my,1,-4)},{transform:position(mx,my)}],{duration:420});
   const adult=document.createElement('div');adult.className='logo-flight';adult.style.width=adult.style.height=size+'px';adult.append(grown.cloneNode());document.body.append(adult);nodes.push(adult);
   await Promise.all([play(stage,[{transform:position(mx,my),opacity:1},{transform:position(mx,my+size*.22,.8,8),opacity:0}],{duration:700,easing:'ease-in'}),play(adult,[{transform:position(mx,my+size*.25,.35),opacity:0},{transform:position(mx,my-12,1.05),opacity:1},{transform:position(mx,my),opacity:1}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'})]);
   const tx=to.left+to.width/2,ty=to.top+to.height/2,targetScale=Math.max(.2,Math.min(to.width,to.height)/size),midX=(mx+tx)/2,midY=(my+ty)/2-12;
   await play(adult,[{transform:position(mx,my)},{transform:position(midX,midY,(1+targetScale)/2,-3),offset:.5},{transform:position(tx,ty,targetScale)}],{duration:1300,easing:'cubic-bezier(.3,.1,.25,1)'});
   destination.style.opacity='';const rest=getComputedStyle(destination).transform;destination.animate([{transform:(rest==='none'?'':rest)+' scale(.92)'},{transform:rest}],{duration:180});cancel();
  }catch{if(mine===ticket)cancel();}
 }
 launch.onclick=hatch;launch.setAttribute('aria-label','Discodocus schlüpfen und zu seinem Platz rollen lassen');
 window.addEventListener('disco:view',cancel);window.addEventListener('disco:logout',cancel);document.addEventListener('keydown',event=>{if(event.key==='Escape')cancel();});
})();
