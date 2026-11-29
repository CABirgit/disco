(()=>{'use strict';
const ART={
 dog:{crop:[390,0,820,820],eyes:[[818,236,17,22],[933,220,13,21]],neck:[820,475,230],coat:'brown'},
 elephant:{crop:[440,0,820,820],eyes:[[834,306,17,22],[984,279,13,21]],neck:[925,570,230],coat:'grey'},
 penguin:{crop:[300,0,850,850],eyes:[[692,208,15,20],[801,176,11,18]],neck:[755,435,180],coat:'grey'},
 whale:{crop:[590,220,680,680],eyes:[[925,493,15,20],[1174,432,9,14]],neck:[1020,720,210],coat:'grey'},
 minerva:{crop:[260,0,780,780],eyes:[[646,176,10,14],[697,170,8,13]],neck:[650,340,180],cloth:'sage',human:true},
 mercury:{crop:[260,0,780,780],eyes:[[668,170,10,13],[721,157,8,12]],neck:[660,315,180],cloth:'ivory',human:true},
 phoenix:{crop:[400,0,800,800],eyes:[[875,263,16,20],[983,253,11,16]],neck:[900,440,180],coat:'gold'},
 jupiter:{crop:[260,0,780,780],eyes:[[650,143,10,13],[704,135,8,12]],neck:[665,335,180],cloth:'ivory',human:true},
 wolf:{crop:[420,0,820,820],eyes:[[831,292,16,23],[951,258,13,22]],neck:[845,550,230],coat:'grey'},
 lion:{crop:[410,0,840,840],eyes:[[829,267,17,23],[946,245,14,23]],neck:[820,635,230],coat:'gold'},
 lupa:{crop:[580,0,700,700],eyes:[[965,306,16,23],[1091,272,13,23]],neck:[1030,570,210],coat:'grey'},
 pegasus:{crop:[480,0,790,790],eyes:[[817,227,16,23],[948,222,13,23]],neck:[840,522,180],coat:'grey'},
 minotaur:{crop:[350,0,850,850],eyes:[[681,166,17,23],[765,160,13,21]],neck:[748,386,200],coat:'brown',cloth:'ochre'},
 medusa:{crop:[260,0,780,780],eyes:[[625,207,14,21],[690,215,12,20]],neck:[655,360,180],cloth:'sage',human:true},
 caesar:{crop:[260,0,780,780],eyes:[[646,136,11,14],[706,133,9,13]],neck:[650,302,190],cloth:'ivory',human:true}
};
const EYES={original:null,amber:'#ba873d',green:'#58886a',blue:'#6688aa',violet:'#9376ae',ice:'#a3c3c5',brown:'#7a563b'};
const loaded=new Map(),variants=new Map();let observer;
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function figure(id){return window.DiscoFigures?.find(f=>f.id===id);}
function details(a){return ART[a.figure];}
function src(a){return new URL('assets/avatars/'+a.figure+'.webp',document.baseURI).href;}
function background(a){return window.DiscoClub?.CATALOG?.find(i=>i.id===a.background)?.color||'#e8f1ee';}
function extra(a,meta){
 const [l,r]=meta.eyes,cx=(l[0]+r[0])/2,cy=(l[1]+r[1])/2,span=Math.max(125,r[0]-l[0]+120);
 if(a.accessory==='headphones')return `<g fill="#507e7d" stroke="#51473e" stroke-width="7" stroke-linecap="round"><path d="M${cx-span/2} ${cy+5}v-65q0-130 ${span/2}-130t${span/2} 130v65" fill="none" stroke-width="15"/><rect x="${cx-span/2-22}" y="${cy-40}" width="44" height="95" rx="19"/><rect x="${cx+span/2-22}" y="${cy-40}" width="44" height="95" rx="19"/></g>`;
 if(!['glasses-round','glasses-star'].includes(a.accessory))return '';
 const stars=a.accessory==='glasses-star',shapes=meta.eyes.map(([x,y,rx,ry])=>{const radius=Math.max(27,rx*2.1);if(!stars)return `<ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${Math.max(28,ry*1.5)}"/>`;const points=Array.from({length:10},(_,i)=>{const angle=-Math.PI/2+i*Math.PI/5,rr=i%2?radius*.53:radius;return [x+Math.cos(angle)*rr,y+Math.sin(angle)*rr].join(',');}).join(' ');return `<polygon points="${points}"/>`;}).join('');
 return `<g stroke="${stars?'#7a5c9c':'#51473e'}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">${shapes}<path d="M${l[0]+l[2]*2} ${l[1]}L${r[0]-r[2]*2} ${r[1]}"/></g>`;
}
function render(a,options={}){
 const meta=details(a);if(!meta)return '';const full=options.full===true,c=full?[0,0,1280,1280]:meta.crop,title=figure(a.figure)?.name||'Figur';const config=safe(JSON.stringify(a));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${safe(title)}" class="avatar-art" data-avatar-look="${config}" ${full?'':'tabindex="0"'}><rect width="200" height="200" rx="30" fill="${background(a)}"/><svg x="8" y="8" width="184" height="184" viewBox="${c.join(' ')}" overflow="hidden"><image href="${src(a)}" width="1280" height="1280" data-avatar-image="${config}"/>${extra(a,meta)}</svg></svg>`;
}
async function imageFor(a){const url=src(a);if(!loaded.has(url))loaded.set(url,new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url;}));return loaded.get(url);}
const rgbCache={},rgb=h=>rgbCache[h]||(rgbCache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
function recolour(d,index,colour){const [r,g,b]=rgb(colour),l=.2126*d[index]+.7152*d[index+1]+.0722*d[index+2],target=.2126*r+.7152*g+.0722*b,scale=l/Math.max(35,target);d[index]=Math.min(255,r*scale);d[index+1]=Math.min(255,g*scale);d[index+2]=Math.min(255,b*scale);}
async function variant(a){const eyeName=(a.eyes||'eyes-original').replace('eyes-','');const key=JSON.stringify([a.figure,a.outfit,eyeName]);if(variants.has(key))return variants.get(key);const meta=details(a),outfit=window.DiscoClub?.CATALOG?.find(i=>i.id===a.outfit),eye=EYES[eyeName];if((!outfit||outfit.cost===0)&&!eye)return src(a);
 const promise=(async()=>{const image=await imageFor(a),canvas=document.createElement('canvas');canvas.width=canvas.height=1280;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,1280,1280);const im=ctx.getImageData(0,0,1280,1280),d=im.data;
 if(meta.cloth&&outfit?.cost>0){for(let y=360;y<1190;y++)for(let x=280;x<990;x++){const n=(y*1280+x)*4;if(d[n+3]<80)continue;const r=d[n],g=d[n+1],b=d[n+2],light=(r+g+b)/3,range=Math.max(r,g,b)-Math.min(r,g,b);const fabric=meta.cloth==='sage'?g>r*.96&&g>b*1.12&&light>65:meta.cloth==='ivory'?range<65&&light>125:r>g*1.1&&g>b*1.15&&light>75&&light<185;if(fabric)recolour(d,n,outfit.color);}}
 if(eye){for(const[cx,cy,rx,ry]of meta.eyes)for(let y=Math.max(0,cy-ry);y<Math.min(1280,cy+ry);y++)for(let x=Math.max(0,cx-rx);x<Math.min(1280,cx+rx);x++){if((x-cx)**2/rx**2+(y-cy)**2/ry**2>1)continue;const n=(y*1280+x)*4,r=d[n],g=d[n+1],b=d[n+2];if(d[n+3]>100&&r>g*1.12&&g>b*1.18&&r>65&&b<145)recolour(d,n,eye);}}
 ctx.putImageData(im,0,0);
 if(!meta.cloth&&outfit?.cost>0){const[cx,cy,w]=meta.neck;ctx.save();ctx.translate(cx,cy);ctx.fillStyle=outfit.color;ctx.strokeStyle='#51473e';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-w/2,-14);ctx.quadraticCurveTo(0,35,w/2,-14);ctx.lineTo(w*.12,w*.4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 return canvas.toDataURL('image/png');})();variants.set(key,promise);return promise;}
function hydrate(root=document){for(const svg of root.querySelectorAll('svg[data-avatar-look][tabindex]'))if(svg.closest('button'))svg.removeAttribute('tabindex');for(const node of root.querySelectorAll('image[data-avatar-image]:not([data-ready])')){node.dataset.ready='true';let a;try{a=JSON.parse(node.dataset.avatarImage);}catch{continue;}variant(a).then(url=>{if(node.isConnected)node.setAttribute('href',url);}).catch(()=>{});}}
function open(a,name=''){const f=figure(a.figure);if(!f||!ART[a.figure])return;document.getElementById('avatar-dialog-name').textContent=name||f.name;document.getElementById('avatar-dialog-info').textContent=f.info;const picture=document.getElementById('avatar-dialog-picture');picture.innerHTML=render(a,{full:true});hydrate(picture);document.getElementById('avatar-dialog').showModal();}
function ready(){if(!document.getElementById('avatar-dialog')){const dialog=document.createElement('dialog');dialog.id='avatar-dialog';dialog.className='avatar-dialog';dialog.innerHTML='<div class="avatar-dialog-top"><h2 id="avatar-dialog-name"></h2><button type="button" class="button secondary" id="avatar-dialog-close" aria-label="Figurenansicht schließen">Schließen</button></div><div id="avatar-dialog-picture"></div><p class="field-help" id="avatar-dialog-info"></p>';document.body.append(dialog);document.getElementById('avatar-dialog-close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};}
 const click=e=>{const svg=e.target.closest('svg[data-avatar-look]');if(!svg||svg.closest('.figure-choice,.shop-item,#topbar-club'))return;const parent=svg.closest('[data-player-name]');open(JSON.parse(svg.dataset.avatarLook),parent?.dataset.playerName||'');};document.addEventListener('click',click);document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('svg[data-avatar-look]')){e.preventDefault();click(e);}});observer=new MutationObserver(()=>hydrate());observer.observe(document.body,{childList:true,subtree:true});hydrate();}
window.DiscoAvatarArt={has:id=>!!ART[id],render,open,eyeColours:EYES,registry:ART};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
