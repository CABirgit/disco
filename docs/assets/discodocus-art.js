/* Move the complete tail tip; the body stays outside the displacement sampler. */
(() => {
 'use strict';let serial=0;const seen=new Set(),cache=new Map(),ns='http://www.w3.org/2000/svg';
 const art={
  standing:{file:'discodocus-standing-v10.webp',ball:[509,466],zone:'M0 0H650V518H345L230 625L210 665H0Z',joint:[166,635],fade:[440,515,550]},
  sitting:{file:'discodocus-sitting-v2.webp',ball:[407,505],zone:'M0 0H510V690H300L200 825H0Z',joint:[140,805],fade:[640,720,750]},
  skating:{file:'discodocus-skating-v2.webp',ball:[1190,410],zone:'M900 0H1254V650H930L875 610L880 565Z',joint:[930,610],fade:[470,545,580]},
  wave:{file:'discodocus-wave-v2.webp',ball:[501,466],zone:'M0 0H550V495L541 495L537 500L531 505L524 510L518 513L510 516L501 518L491 516L481 512H335L220 625L200 665H0Z',joint:[156,635],fade:[435,500,535]},
  relaxed:{file:'discodocus-relaxed-v1.webp',ball:[490,495],zone:'M0 0H580V580H310L180 745H0Z',joint:[120,720],fade:[535,610,645]},
  grammar:{file:'discodocus-grammar-v1.webp',ball:[390,350],zone:'M0 0H500V500H350L150 750H0Z',joint:[100,700],fade:[480,640,700]},
  reading:{file:'discodocus-reading-v2.webp',ball:[304,276],zone:'M0 0H430V365H300L115 580H0Z',joint:[80,560],fade:[350,430,480]},
  collection:{file:'discodocus-collection-v3.webp',ball:[304,690],zone:'M0 500H380V740L325 775L285 845L245 915L230 980L240 1030H0Z',joint:[130,980],fade:[850,960,1000]},
  question:{file:'discodocus-question-v2.webp',ball:[980,650],zone:'M850 0H1254V960H1120L1100 920L1070 870L850 760Z',joint:[1130,920],fade:[800,870,910]}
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
   // Distance to the moving tail and to stationary opaque pixels. The field
   // extends into nearby transparency, but reaches exactly zero on the body.
   const distance=(seeds)=>{const d=new Float32Array(n);for(let k=0;k<n;k++)d[k]=seeds(k)?0:100000;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=y*size+x;let v=d[k];if(x)v=Math.min(v,d[k-1]+1);if(y){v=Math.min(v,d[k-size]+1);if(x)v=Math.min(v,d[k-size-1]+1.414214);if(x<size-1)v=Math.min(v,d[k-size+1]+1.414214);}d[k]=v;}
    for(let y=size-1;y>=0;y--)for(let x=size-1;x>=0;x--){const k=y*size+x;let v=d[k];if(x<size-1)v=Math.min(v,d[k+1]+1);if(y<size-1){v=Math.min(v,d[k+size]+1);if(x)v=Math.min(v,d[k+size-1]+1.414214);if(x<size-1)v=Math.min(v,d[k+size+1]+1.414214);}d[k]=v;}return d;};
   const movingArea=new Float32Array(n);const nearTail=distance(k=>expanded[k]),nearBody=distance(k=>pixels[k*4+3]>=32&&(!expanded[k]||Math.floor(k/size)>=a.fade[1])),map=ctx.createImageData(size,size),theta=2.6*Math.PI/180,scale=80,smooth=t=>t*t*(3-2*t);
   for(let k=0;k<n;k++){const i=k*4,x=k%size,y=Math.floor(k/size);map.data[i]=map.data[i+1]=map.data[i+2]=128;map.data[i+3]=255;
    const fade=smooth(clamp((a.fade[1]-y)/(a.fade[1]-a.fade[0]))),tailWeight=fade*smooth(clamp((48-nearTail[k])/16))*smooth(clamp((nearBody[k]-2)/24));
    // The ball can touch the back in the illustration. Keep its whole disc
    // rigid instead of pinning its lower edge to nearby stationary pixels.
    const ballWeight=smooth(clamp((128-Math.hypot(x-a.ball[0],y-a.ball[1]))/32)),w=Math.max(tailWeight,ballWeight);
    // Only selected tail pixels and transparency belong to the moving source.
    // In particular, the ball's influence never takes body pixels with it.
    movingArea[k]=(expanded[k]||pixels[i+3]===0)&&w>=.001?1:0;if(!w)continue;
    const angle=theta*w,dx=x-a.joint[0],dy=y-a.joint[1];map.data[i]=Math.round(128+(Math.cos(angle)*dx-Math.sin(angle)*dy-dx)*255/scale);map.data[i+1]=Math.round(128+(Math.sin(angle)*dx+Math.cos(angle)*dy-dy)*255/scale);
   }
   ctx.putImageData(map,0,0);const mapUrl=canvas.toDataURL('image/png');
   // Cut the moving source before displacement, then place it over the original
   // stationary part. The moving ball is not clipped by its old footprint.
   const mask=ctx.createImageData(size,size);for(let k=0;k<n;k++){const i=k*4,v=Math.round(255*movingArea[k]);mask.data[i]=mask.data[i+1]=mask.data[i+2]=v;mask.data[i+3]=255;}ctx.putImageData(mask,0,0);const movingMask=canvas.toDataURL('image/png');return{map:mapUrl,movingMask,pixels:write};
  })();cache.set(a.file,task);return task;
 }
 function create(pose='standing',options={}){
  const a=art[pose]||art.standing,id='discodocus-'+(++serial),b=document.createElement('button');b.type='button';b.className='discodocus-art';b.dataset.pose=pose;b.setAttribute('aria-label','Discodocus');b.dataset.rigReady='false';
  const svg=node('svg',{viewBox:'0 0 1254 1254','aria-hidden':'true',focusable:'false'}),defs=node('defs');svg.append(defs);
  const filter=node('filter',{id:id+'-motion',filterUnits:'userSpaceOnUse',x:'-80',y:'-80',width:'1414',height:'1414','color-interpolation-filters':'sRGB'}),mapImage=node('feImage',{x:'0',y:'0',width:'1254',height:'1254',result:'map'}),neutralMap=node('feFlood',{'flood-color':'rgb(128,128,128)','flood-opacity':'1',x:'-80',y:'-80',width:'1414',height:'1414',result:'neutral-map'}),extendedMap=node('feComposite',{in:'map',in2:'neutral-map',operator:'over',result:'extended-map'}),bias=node('feComponentTransfer',{in:'extended-map',result:'centered-map'});for(const channel of ['R','G'])bias.append(node('feFunc'+channel,{type:'linear',slope:'1',intercept:String(-1/510)}));const movingSource=node('feComposite',{in:'SourceGraphic',in2:'field-alpha',operator:'in',result:'moving-source'}),displacement=node('feDisplacementMap',{in:'moving-source',in2:'centered-map',scale:'0',xChannelSelector:'R',yChannelSelector:'G','class':'discodocus-displacement',result:'moved'}),motion=node('animate',{attributeName:'scale',begin:'indefinite',dur:'.9s',repeatCount:'1',fill:'remove',values:'0;80;-3;50;0'});displacement.append(motion);const fieldImage=node('feImage',{x:'0',y:'0',width:'1254',height:'1254',result:'field'}),fieldAlpha=node('feColorMatrix',{in:'field',type:'matrix',values:'0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0',result:'field-alpha'}),stationaryPart=node('feComposite',{in:'SourceGraphic',in2:'field-alpha',operator:'out',result:'stationary-part'}),merge=node('feComposite',{in:'moved',in2:'stationary-part',operator:'over'});filter.append(mapImage,neutralMap,extendedMap,bias,fieldImage,fieldAlpha,movingSource,displacement,stationaryPart,merge);defs.append(filter);
  const url=urlFor(a);const tail=node('g',{'class':'discodocus-tail',filter:'url(#'+id+'-motion)'}),sparkles=node('g',{'class':'discodocus-sparkles',opacity:'0',transform:'translate('+a.ball.join(' ')+')'}),shine=node('animate',{attributeName:'opacity',begin:'indefinite',dur:'.9s',repeatCount:'1',fill:'remove',values:'0;.85;.3;.9;0'});for(const[x,y,r,colour]of[[-57,-15,8,'#f5ffff'],[30,-48,6,'#e7e3ff'],[56,18,5,'#e9fff7'],[-8,57,4,'#ffffff']])sparkles.append(node('path',{d:'M'+x+' '+(y-r)+'Q'+(x+r*.2)+' '+(y-r*.2)+' '+(x+r)+' '+y+'Q'+(x+r*.2)+' '+(y+r*.2)+' '+x+' '+(y+r)+'Q'+(x-r*.2)+' '+(y+r*.2)+' '+(x-r)+' '+y+'Q'+(x-r*.2)+' '+(y-r*.2)+' '+x+' '+(y-r)+'Z',fill:colour,stroke:'#78a5b9','stroke-width':'1.2'}));sparkles.append(shine);tail.append(node('image',{href:url,width:'1254',height:'1254'}),sparkles);svg.append(tail);b.append(svg);
  const ready=rigFor(a).then(r=>{mapImage.setAttribute('href',r.map);fieldImage.setAttribute('href',r.movingMask);b.dataset.rigReady='true';return r;}).catch(()=>{b.dataset.rigReady='error'});let timer;b.onclick=async()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;await ready;if(!b.isConnected||b.dataset.rigReady!=='true')return;clearTimeout(timer);b.classList.add('dino-wag');motion.beginElement();shine.beginElement();timer=setTimeout(()=>b.classList.remove('dino-wag'),1050)};if(options.enter)b.classList.add('dino-arrive');return b;
 }
 function celebrate(key){const owner=window.DiscoCloud?.user?.id||'local',id=owner+':'+key;if(seen.has(id))return;seen.add(id);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelector('.dino-victory-run')?.remove();const overlay=document.createElement('div');overlay.className='dino-victory-run';overlay.setAttribute('aria-hidden','true');const image=document.createElement('img');image.src=urlFor(art.skating);image.alt='';overlay.append(image);document.body.append(overlay);setTimeout(()=>overlay.remove(),2900)}
 window.addEventListener('disco:logout',()=>document.querySelector('.dino-victory-run')?.remove());window.DiscoDocusArt={create,celebrate,poses:Object.keys(art),rigFor:pose=>rigFor(art[pose])};
})();
