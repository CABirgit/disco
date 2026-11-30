/* Exact connected tail masks are computed for rendering; source images stay intact. */
(() => {
 'use strict';let serial=0;const seen=new Set(),cache=new Map(),ns='http://www.w3.org/2000/svg';
 const art={
  standing:{file:'discodocus-standing-v10.webp',ball:[509,466],zone:'M0 0H650V518H345L230 625L210 665H0Z',joint:[166,635],fade:[595,625,655]},
  sitting:{file:'discodocus-sitting-v2.webp',ball:[407,505],zone:'M0 0H510V690H300L200 825H0Z',joint:[140,805],fade:[750,790,825]},
  skating:{file:'discodocus-skating-v2.webp',ball:[1190,410],zone:'M900 0H1254V650H930L875 610L880 565Z',joint:[930,610],fade:[550,590,635]},
  wave:{file:'discodocus-wave-v1.webp',ball:[501,466],zone:'M0 0H550V495L541 495L537 500L531 505L524 510L518 513L510 516L501 518L491 516L481 512H335L220 625L200 665H0Z',joint:[156,635],fade:[595,625,655]},
  relaxed:{file:'discodocus-relaxed-v1.webp',ball:[490,495],zone:'M0 0H580V580H310L180 745H0Z',joint:[120,720],fade:[670,700,740]},
  question:{file:'discodocus-question-v2.webp',ball:[980,650],zone:'M850 0H1254V960H1120L1100 920L1070 870L850 760Z',joint:[1130,920],fade:[870,910,950]}
 };
 function node(name,attrs={}){const n=document.createElementNS(ns,name);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;}
 function urlFor(a){return window.DISCO_PREVIEW_IMAGES?.[a.file]||new URL('assets/'+a.file,document.baseURI).href;}
 const clamp=x=>Math.max(0,Math.min(1,x));
 function rigFor(a){
  if(cache.has(a.file))return cache.get(a.file);
  const task=(async()=>{
   const im=new Image();im.src=urlFor(a);await im.decode();const size=1254,n=size*size,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,size,size);const pixels=ctx.getImageData(0,0,size,size).data;ctx.clearRect(0,0,size,size);ctx.fillStyle='white';ctx.fill(new Path2D(a.zone));const region=ctx.getImageData(0,0,size,size).data,selected=new Uint8Array(n),queue=new Uint32Array(n);
   let seed=a.ball[1]*size+a.ball[0];if(pixels[seed*4+3]<32)throw Error('Tail anchor is outside its artwork');let read=0,write=1;queue[0]=seed;selected[seed]=1;
   while(read<write){const k=queue[read++],x=k%size;for(const j of [x?k-1:-1,x<size-1?k+1:-1,k>=size?k-size:-1,k<n-size?k+size:-1])if(j>=0&&!selected[j]&&region[j*4+3]&&pixels[j*4+3]>=32){selected[j]=1;queue[write++]=j;}}
   if(write<100||write>300000)throw Error('Tail component needs review');
   // Restore one antialias pixel around the chosen component, never another contour.
   const expanded=selected.slice();for(let q=0;q<write;q++){const k=queue[q],x=k%size;for(const j of[x?k-1:-1,x<size-1?k+1:-1,k>=size?k-size:-1,k<n-size?k+size:-1])if(j>=0&&region[j*4+3]&&pixels[j*4+3]>0&&pixels[j*4+3]<32)expanded[j]=1;}
   const removal=ctx.createImageData(size,size),tail=ctx.createImageData(size,size),map=ctx.createImageData(size,size),theta=2.6*Math.PI/180,scale=80;
   for(let k=0;k<n;k++){const i=k*4,x=k%size,y=Math.floor(k/size);map.data[i]=map.data[i+1]=128;map.data[i+2]=128;map.data[i+3]=255;
    // Remove and restore the same connected pixels. The motion itself smoothly
    // reaches zero before the join, so no rotating cut edge opens at the body.
    if(expanded[k]){removal.data[i+3]=255;tail.data[i]=tail.data[i+1]=tail.data[i+2]=tail.data[i+3]=255;}
    const t=clamp((a.fade[1]-y)/(a.fade[1]-a.fade[0])),w=t*t*(3-2*t),angle=theta*w,dx=x-a.joint[0],dy=y-a.joint[1];
    map.data[i]=Math.round(128+(Math.cos(angle)*dx-Math.sin(angle)*dy-dx)*255/scale);map.data[i+1]=Math.round(128+(Math.sin(angle)*dx+Math.cos(angle)*dy-dy)*255/scale);
   }
   ctx.putImageData(removal,0,0);const body=canvas.toDataURL('image/png');ctx.putImageData(tail,0,0);const tailUrl=canvas.toDataURL('image/png');ctx.putImageData(map,0,0);return{body,tail:tailUrl,map:canvas.toDataURL('image/png'),pixels:write};
  })();cache.set(a.file,task);return task;
 }
 function create(pose='standing',options={}){
  const a=art[pose]||art.standing,id='discodocus-'+(++serial),b=document.createElement('button');b.type='button';b.className='discodocus-art';b.dataset.pose=pose;b.setAttribute('aria-label','Discodocus');b.dataset.rigReady='false';
  const svg=node('svg',{viewBox:'0 0 1254 1254','aria-hidden':'true',focusable:'false'}),defs=node('defs'),bodyMask=node('mask',{id:id+'-body',maskUnits:'userSpaceOnUse',x:'0',y:'0',width:'1254',height:'1254'}),bodyRemoval=node('image',{width:'1254',height:'1254'}),tailMask=node('mask',{id:id+'-tail',maskUnits:'userSpaceOnUse',x:'0',y:'0',width:'1254',height:'1254'}),tailCut=node('image',{width:'1254',height:'1254'});bodyMask.append(node('rect',{width:'1254',height:'1254',fill:'white'}),bodyRemoval);tailMask.append(tailCut);defs.append(bodyMask,tailMask);svg.append(defs);
  const filter=node('filter',{id:id+'-motion',filterUnits:'userSpaceOnUse',x:'-80',y:'-80',width:'1414',height:'1414','color-interpolation-filters':'sRGB'}),mapImage=node('feImage',{x:'0',y:'0',width:'1254',height:'1254',result:'map'}),bias=node('feComponentTransfer',{in:'map',result:'centered-map'});for(const channel of ['R','G'])bias.append(node('feFunc'+channel,{type:'linear',slope:'1',intercept:String(-1/510)}));const displacement=node('feDisplacementMap',{in:'SourceGraphic',in2:'centered-map',scale:'0',xChannelSelector:'R',yChannelSelector:'G','class':'discodocus-displacement'}),motion=node('animate',{attributeName:'scale',begin:'indefinite',dur:'.9s',repeatCount:'1',fill:'remove',values:'0;80;-3;50;0'});displacement.append(motion);filter.append(mapImage,bias,displacement);defs.append(filter);
  const url=urlFor(a);svg.append(node('image',{href:url,width:'1254',height:'1254',mask:'url(#'+id+'-body)'}));const tail=node('g',{'class':'discodocus-tail',filter:'url(#'+id+'-motion)'}),sparkles=node('g',{'class':'discodocus-sparkles',opacity:'0',transform:'translate('+a.ball.join(' ')+')'}),shine=node('animate',{attributeName:'opacity',begin:'indefinite',dur:'.9s',repeatCount:'1',fill:'remove',values:'0;.85;.3;.9;0'});for(const[x,y,r,colour]of[[-57,-15,8,'#f5ffff'],[30,-48,6,'#e7e3ff'],[56,18,5,'#e9fff7'],[-8,57,4,'#ffffff']])sparkles.append(node('path',{d:'M'+x+' '+(y-r)+'Q'+(x+r*.2)+' '+(y-r*.2)+' '+(x+r)+' '+y+'Q'+(x+r*.2)+' '+(y+r*.2)+' '+x+' '+(y+r)+'Q'+(x-r*.2)+' '+(y+r*.2)+' '+(x-r)+' '+y+'Q'+(x-r*.2)+' '+(y-r*.2)+' '+x+' '+(y-r)+'Z',fill:colour,stroke:'#78a5b9','stroke-width':'1.2'}));sparkles.append(shine);tail.append(node('image',{href:url,width:'1254',height:'1254',mask:'url(#'+id+'-tail)'}),sparkles);svg.append(tail);b.append(svg);
  const ready=rigFor(a).then(r=>{bodyRemoval.setAttribute('href',r.body);tailCut.setAttribute('href',r.tail);mapImage.setAttribute('href',r.map);b.dataset.rigReady='true';return r;}).catch(()=>{b.dataset.rigReady='error'});let timer;b.onclick=async()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;await ready;if(!b.isConnected||b.dataset.rigReady!=='true')return;clearTimeout(timer);b.classList.add('dino-wag');motion.beginElement();shine.beginElement();timer=setTimeout(()=>b.classList.remove('dino-wag'),1050)};if(options.enter)b.classList.add('dino-arrive');return b;
 }
 function celebrate(key){const owner=window.DiscoCloud?.user?.id||'local',id=owner+':'+key;if(seen.has(id))return;seen.add(id);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelector('.dino-victory-run')?.remove();const overlay=document.createElement('div');overlay.className='dino-victory-run';overlay.setAttribute('aria-hidden','true');const image=document.createElement('img');image.src=urlFor(art.skating);image.alt='';overlay.append(image);document.body.append(overlay);setTimeout(()=>overlay.remove(),2900)}
 window.addEventListener('disco:logout',()=>document.querySelector('.dino-victory-run')?.remove());window.DiscoDocusArt={create,celebrate,poses:Object.keys(art),rigFor:pose=>rigFor(art[pose])};
})();
