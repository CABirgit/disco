(()=>{'use strict';
const ART={
 juno:{crop:[330,0,640,640],eyes:[[625,164,10,14],[680,164,8,12]],neck:[650,335,180],cloth:'plum',human:true},
 venus:{crop:[330,0,640,640],eyes:[[640,160,10,14],[694,169,8,12]],neck:[660,345,180],cloth:'rose',human:true},
 diana:{crop:[330,0,640,640],eyes:[[615,134,10,14],[665,138,8,12]],neck:[630,300,180],cloth:'teal',human:true},
 ceres:{crop:[330,0,640,640],eyes:[[629,160,10,14],[685,175,8,12]],neck:[650,330,180],cloth:'ochre',human:true},
 vesta:{crop:[330,0,640,640],eyes:[[626,145,10,14],[682,149,8,12]],neck:[650,320,180],cloth:'blue',human:true},
 proserpina:{crop:[330,0,640,640],eyes:[[626,159,10,14],[681,169,8,12]],neck:[650,335,180],cloth:'plum',human:true},
 mars:{crop:[330,0,640,640],eyes:[[634,104,9,11],[679,102,7,10]],neck:[650,280,180],cloth:'rust',human:true},
 apollo:{crop:[330,0,640,640],eyes:[[608,120,9,12],[655,109,7,11]],neck:[630,280,180],cloth:'ochre',human:true},
 neptune:{crop:[330,0,640,640],eyes:[[625,115,9,12],[671,111,7,11]],neck:[650,310,180],cloth:'teal',human:true},
 vulcan:{crop:[330,0,640,640],eyes:[[604,115,9,12],[656,109,7,11]],neck:[630,300,180],cloth:'brown',human:true},
 pluto:{crop:[330,0,640,640],eyes:[[634,119,9,12],[677,124,7,11]],neck:[650,310,180],cloth:'plum',human:true},
 bacchus:{crop:[330,0,640,640],eyes:[[598,124,9,12],[640,114,7,11]],neck:[625,310,180],cloth:'sage',human:true},
 cerberus:{crop:[200,0,1000,1000],eyes:[[512,338,14,18],[600,305,11,16],[795,230,14,18],[885,205,10,16],[1040,335,12,17]],pairs:[[0,1],[2,3],[4]],neck:[735,710,250],coat:'brown'},
 hydra:{file:'hydra-nine-v2.webp',headCount:9,crop:[0,0,1254,1254],eyes:[[188,374,12,15],[474,338,12,15],[333,575,12,15],[678,86,12,15],[974,167,12,15],[810,442,12,15],[1099,386,12,15]],pairs:[[0],[1],[2],[3],[4],[5],[6]],neck:[700,940,190],coat:'green'},
 griffin:{crop:[430,0,800,800],eyes:[[859,209,14,20]],neck:[850,555,190],coat:'gold'},
 'nemean-lion':{crop:[490,0,790,790],eyes:[[923,270,17,22],[1034,261,13,21]],neck:[930,655,230],coat:'gold'},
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
function src(a){return new URL('assets/avatars/'+(details(a)?.file||a.figure+'.webp'),document.baseURI).href;}
function background(a){return window.DiscoClub?.CATALOG?.find(i=>i.id===a.background)?.color||'#e8f1ee';}
function extra(a,meta){
 const pairs=meta.pairs||[meta.eyes.length>1?[0,1]:[0]];
 if(a.accessory==='headphones')return pairs.map(pair=>{const l=meta.eyes[pair[0]],r=meta.eyes[pair[1]??pair[0]],cx=(l[0]+r[0])/2,cy=(l[1]+r[1])/2,span=Math.max(125,r[0]-l[0]+120);return `<g fill="#507e7d" stroke="#51473e" stroke-width="7" stroke-linecap="round"><path d="M${cx-span/2} ${cy+5}v-65q0-130 ${span/2}-130t${span/2} 130v65" fill="none" stroke-width="15"/><rect x="${cx-span/2-22}" y="${cy-40}" width="44" height="95" rx="19"/><rect x="${cx+span/2-22}" y="${cy-40}" width="44" height="95" rx="19"/></g>`;}).join('');
 if(!['glasses-round','glasses-star'].includes(a.accessory))return '';
 const stars=a.accessory==='glasses-star',shapes=meta.eyes.map(([x,y,rx,ry])=>{const radius=Math.max(27,rx*2.1);if(!stars)return `<ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${Math.max(28,ry*1.5)}"/>`;const points=Array.from({length:10},(_,i)=>{const angle=-Math.PI/2+i*Math.PI/5,rr=i%2?radius*.53:radius;return [x+Math.cos(angle)*rr,y+Math.sin(angle)*rr].join(',');}).join(' ');return `<polygon points="${points}"/>`;}).join('');
 const bridges=pairs.filter(p=>p.length===2).map(p=>{const l=meta.eyes[p[0]],r=meta.eyes[p[1]];return `<path d="M${l[0]+l[2]*2} ${l[1]}L${r[0]-r[2]*2} ${r[1]}"/>`;}).join('');
 return `<g stroke="${stars?'#7a5c9c':'#51473e'}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">${shapes}${bridges}</g>`;
}
function render(a,options={}){
 const preview=options.preview===true&&['localhost','127.0.0.1'].includes(location.hostname);a={...a};if(preview)a.__preview=true;else if(!window.DiscoClub?.COSMETICS_RELEASED){Object.assign(a,{outfit:'outfit-basic',eyes:'eyes-original',accessory:'accessory-none',background:'bg-studio'});}
 if(!preview&&window.DiscoClub&&!window.DiscoClub.RELEASED_FIGURES.has(a.figure))a.figure='wolf';
 const meta=details(a);if(!meta)return '';const full=options.full===true,c=full?[0,0,1254,1254]:meta.crop,title=figure(a.figure)?.name||'Figur';const config=safe(JSON.stringify(a));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${safe(title)}" class="avatar-art" data-avatar-look="${config}" ${full?'':'tabindex="0"'}><rect width="200" height="200" rx="30" fill="${background(a)}"/><svg x="8" y="8" width="184" height="184" viewBox="${c.join(' ')}" overflow="hidden"><image href="${src(a)}" width="1254" height="1254" data-avatar-image="${config}"/>${extra(a,meta)}</svg></svg>`;
}
async function imageFor(a){const url=src(a);if(!loaded.has(url))loaded.set(url,new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url;}));return loaded.get(url);}
const rgbCache={},rgb=h=>rgbCache[h]||(rgbCache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
function recolour(d,index,colour){const [r,g,b]=rgb(colour),l=.2126*d[index]+.7152*d[index+1]+.0722*d[index+2],target=.2126*r+.7152*g+.0722*b,scale=l/Math.max(35,target);d[index]=Math.min(255,r*scale);d[index+1]=Math.min(255,g*scale);d[index+2]=Math.min(255,b*scale);}
async function variant(a){const eyeName=(a.eyes||'eyes-original').replace('eyes-','');const key=JSON.stringify([a.figure,a.outfit,eyeName]);if(variants.has(key))return variants.get(key);const meta=details(a),outfit=window.DiscoClub?.CATALOG?.find(i=>i.id===a.outfit),eye=EYES[eyeName];if((!outfit||outfit.cost===0)&&!eye)return src(a);
 const promise=(async()=>{const image=await imageFor(a),canvas=document.createElement('canvas');canvas.width=canvas.height=1254;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,1254,1254);const im=ctx.getImageData(0,0,1254,1254),d=im.data;
 if(meta.cloth&&outfit?.cost>0){for(let y=360;y<1190;y++)for(let x=280;x<990;x++){const n=(y*1254+x)*4;if(d[n+3]<80)continue;const r=d[n],g=d[n+1],b=d[n+2],light=(r+g+b)/3,range=Math.max(r,g,b)-Math.min(r,g,b);const fabric=meta.cloth==='sage'?g>r*.96&&g>b*1.12&&light>65:meta.cloth==='ivory'?range<65&&light>125:meta.cloth==='plum'?r>g*1.2&&b>g*1.12&&light>55:meta.cloth==='rose'?r>g*1.25&&b>g*.85&&b<r*.85&&light>80:meta.cloth==='teal'?g>r*1.12&&b>r*1.08&&light>60:meta.cloth==='blue'?b>r*1.1&&b>g*1.08&&light>65:meta.cloth==='brown'?r>g*1.2&&g>b*1.12&&light>50&&light<120:meta.cloth==='rust'?r>g*1.35&&g>b*1.1&&light>60&&light<150:r>g*1.1&&g>b*1.15&&light>75&&light<185;if(fabric)recolour(d,n,outfit.color);}}
 if(eye){for(const[cx,cy,rx,ry]of meta.eyes)for(let y=Math.max(0,cy-ry);y<Math.min(1254,cy+ry);y++)for(let x=Math.max(0,cx-rx);x<Math.min(1254,cx+rx);x++){if((x-cx)**2/rx**2+(y-cy)**2/ry**2>1)continue;const n=(y*1254+x)*4,r=d[n],g=d[n+1],b=d[n+2];if(d[n+3]>100&&r>g*1.12&&g>b*1.18&&r>65&&b<145)recolour(d,n,eye);}}
 ctx.putImageData(im,0,0);
 if(!meta.cloth&&outfit?.cost>0){const[cx,cy,w]=meta.neck;ctx.save();ctx.translate(cx,cy);ctx.fillStyle=outfit.color;ctx.strokeStyle='#51473e';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-w/2,-14);ctx.quadraticCurveTo(0,35,w/2,-14);ctx.lineTo(w*.12,w*.4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 return canvas.toDataURL('image/png');})();variants.set(key,promise);return promise;}
function hydrate(root=document){for(const svg of root.querySelectorAll('svg[data-avatar-look][tabindex]'))if(svg.closest('button'))svg.removeAttribute('tabindex');for(const node of root.querySelectorAll('image[data-avatar-image]:not([data-ready])')){node.dataset.ready='true';let a;try{a=JSON.parse(node.dataset.avatarImage);}catch{continue;}variant(a).then(url=>{if(node.isConnected)node.setAttribute('href',url);}).catch(()=>{});}}
function open(a,name='',options={}){const f=figure(a.figure);if(!f||!ART[a.figure])return;document.getElementById('avatar-dialog-name').textContent=name||f.name;document.getElementById('avatar-dialog-info').textContent=f.info;const picture=document.getElementById('avatar-dialog-picture');picture.innerHTML=render(a,{full:true});hydrate(picture);const dialog=document.getElementById('avatar-dialog');for(const r of ['bronze','silver','gold','holo','mythic'])dialog.classList.toggle('dc-rarity-'+r,options.cardRarity===r);dialog.classList.toggle('dc-card-view',!!options.cardRarity);dialog.showModal();}
function ready(){if(!document.getElementById('avatar-dialog')){const dialog=document.createElement('dialog');dialog.id='avatar-dialog';dialog.className='avatar-dialog';dialog.innerHTML='<div class="avatar-dialog-top"><h2 id="avatar-dialog-name"></h2><button type="button" class="button secondary" id="avatar-dialog-close" aria-label="Figurenansicht schließen">Schließen</button></div><div id="avatar-dialog-picture"></div><p class="field-help" id="avatar-dialog-info"></p>';document.body.append(dialog);document.getElementById('avatar-dialog-close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};}
 const click=e=>{const svg=e.target.closest('svg[data-avatar-look]');if(!svg||svg.closest('.figure-choice,.shop-item,#topbar-club'))return;const parent=svg.closest('[data-player-name]');open(JSON.parse(svg.dataset.avatarLook),parent?.dataset.playerName||'');};document.addEventListener('click',click);document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('svg[data-avatar-look]')){e.preventDefault();click(e);}});observer=new MutationObserver(()=>hydrate());observer.observe(document.body,{childList:true,subtree:true});hydrate();}
window.DiscoAvatarArt={has:id=>!!ART[id],render,open,eyeColours:EYES,registry:ART};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
