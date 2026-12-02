/* Öffentlich freigegebene Garderobe; derselbe Ebenenrenderer wie in der Designwerkstatt. */
(()=>{'use strict';
const D=window.DiscoWardrobeData,TG=window.DiscoThemedGadgets;TG.register(D.themeItems);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NATURAL=[['blue','Blau','#6486a2'],['green','Grün','#658264'],['grey','Grau','#7e8590'],['brown','Braun','#855c3f'],['hazel','Hasel','#a99051']],SPECIAL=[['violet','Violett','#9373b2'],['ice','Eis','#a4cbd0'],['star','Sternenglanz','#d3b06c']];
const imageCache=new Map(),variantCache=new Map();let svgSerial=0;
function imagePath(path){return D.images[path]||'';}
function loadImage(path){if(!imageCache.has(path))imageCache.set(path,new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Bild konnte nicht geladen werden.'));im.src=imagePath(path);}));if(imageCache.size>16){const first=imageCache.keys().next().value;if(first!==path)imageCache.delete(first);}return imageCache.get(path);}
function itemById(id,figure){return D.items.find(i=>i.id===id&&(!i.figure||i.figure===figure));}
function sceneItem(slot,id){return(D.scenes[slot==='balloon'?'balloons':slot==='companion'?'companions':'backgrounds']||[]).find(i=>i.id===id);}
function paintLegacyOutfit(ctx,meta,id){const outfit=window.DiscoClub.CATALOG.find(i=>i.id===id);if(!outfit?.color||!outfit.cost)return;const im=ctx.getImageData(0,0,1254,1254),d=im.data;
 if(meta.cloth){for(let y=360;y<1190;y++)for(let x=280;x<990;x++){const n=(y*1254+x)*4;if(d[n+3]<80)continue;const r=d[n],g=d[n+1],b=d[n+2],light=(r+g+b)/3,range=Math.max(r,g,b)-Math.min(r,g,b);const fabric=meta.cloth==='sage'?g>r*.96&&g>b*1.12&&light>65:meta.cloth==='ivory'?range<65&&light>125:meta.cloth==='plum'?r>g*1.2&&b>g*1.12&&light>55:meta.cloth==='rose'?r>g*1.25&&b>g*.85&&b<r*.85&&light>80:meta.cloth==='teal'?g>r*1.12&&b>r*1.08&&light>60:meta.cloth==='blue'?b>r*1.1&&b>g*1.08&&light>65:meta.cloth==='brown'?r>g*1.2&&g>b*1.12&&light>50&&light<120:meta.cloth==='rust'?r>g*1.35&&g>b*1.1&&light>60&&light<150:r>g*1.1&&g>b*1.15&&light>75&&light<185;if(fabric)recolour(d,n,outfit.color);}}

ctx.putImageData(im,0,0);}
const rgbCache={},rgb=h=>rgbCache[h]||(rgbCache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
function recolour(d,index,colour){const [r,g,b]=rgb(colour),l=.2126*d[index]+.7152*d[index+1]+.0722*d[index+2],target=.2126*r+.7152*g+.0722*b,scale=l/Math.max(35,target);d[index]=Math.min(255,r*scale);d[index+1]=Math.min(255,g*scale);d[index+2]=Math.min(255,b*scale);}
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
const EYES=Object.fromEntries([['original',null],...[...NATURAL,...SPECIAL].map(c=>[c[0],c[2]])]);
function colorOf(id){return [...NATURAL,...SPECIAL].find(c=>c[0]===id)?.[2]}
function eyeName(id){return [...NATURAL,...SPECIAL].find(c=>c[0]===id)?.[1]||'Gezeichnete Farbe'}
function paintEyes(ctx,pose,colourId){const hex=colorOf(colourId);if(!hex||!pose.eyes?.length)return 0;const im=ctx.getImageData(0,0,1254,1254),result=window.DiscoIrisColor.recolor(im.data,1254,1254,pose,hex);if(result.changed)ctx.putImageData(im,0,0);return result.changed;}
async function renderVariant(f,l,base){const key=[base,l.hair,l.eyes,l.legacyOutfit,l['golden-hooves'],l['golden-wingtips']].join('|');if(variantCache.has(key))return variantCache.get(key);
 const promise=(async()=>{const im=await loadImage(base);let canvas;if(f.hairMask&&l.hair!=='original')canvas=window.DiscoHairWorkshop.render(im,f.id,l.hair).canvas;else{canvas=document.createElement('canvas');canvas.width=canvas.height=1254;canvas.getContext('2d').drawImage(im,0,0,1254,1254)}
 const ctx=canvas.getContext('2d',{willReadFrequently:true});const eyeChanged=paintEyes(ctx,f.pose,l.eyes);paintLegacyOutfit(ctx,f.pose,l.legacyOutfit);
 for(const slot of ['golden-hooves','golden-wingtips']){const i=D.items.find(i=>i.figure===f.id&&i.id===l[slot]);if(!i?.maskAsset)continue;const mask=await loadImage(i.maskAsset);const mc=document.createElement('canvas');mc.width=mc.height=1254;const mctx=mc.getContext('2d',{willReadFrequently:true});mctx.drawImage(mask,0,0,1254,1254);const m=mctx.getImageData(0,0,1254,1254).data,data=ctx.getImageData(0,0,1254,1254),p=data.data,hex=i.colour||'#c69a45',rgb=[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16));for(let n=0;n<p.length;n+=4){if(p[n+3]<100||m[n+3]<8)continue;const a=m[n+3]/255,lum=(.2126*p[n]+.7152*p[n+1]+.0722*p[n+2])/155;for(let j=0;j<3;j++)p[n+j]=Math.round(p[n+j]*(1-a)+Math.min(255,rgb[j]*Math.max(.35,lum))*a)}ctx.putImageData(data,0,0)}
 return {url:canvas.toDataURL('image/png'),eyeChanged};})();variantCache.set(key,promise);if(variantCache.size>32){const first=variantCache.keys().next().value;if(first!==key)variantCache.delete(first)}return promise;
}
function layerMarkup(item,prefix,figure){if(item?.codeDesign)return TG.headwear(figure,item,prefix);if(!item?.layerAsset||!imagePath(item.layerAsset))return '';const image=`<image href="${imagePath(item.layerAsset)}" width="1254" height="1254"/>`;
 if(item.renderParts?.length)return item.renderParts.map((p,n)=>{const id=prefix+'-clip-'+n,rect=p.clipRect||[p.sourceBbox[0],p.sourceBbox[1],p.sourceBbox[2]-p.sourceBbox[0],p.sourceBbox[3]-p.sourceBbox[1]],t=p.svgTransform||'';return `<g transform="${esc(t)}"><defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${rect[0]}" y="${rect[1]}" width="${rect[2]}" height="${rect[3]}"/></clipPath></defs><g clip-path="url(#${id})">${image}</g></g>`}).join('');
 const transform=typeof item.renderTransform==='string'?item.renderTransform:item.renderTransform?.svgTransform||item.transform||'';return `<g transform="${esc(transform)}">${image}</g>`;
}
function accessoryGraphics(f,id,prefix){
 if(!id)return{back:'',front:''};
 const themed=TG.item(id);if(themed){if(!TG.eligible(themed,f))return{back:'',front:''};const base=accessoryGraphics({...f,gadgetPalette:themed.palette},themed.baseId,prefix+'-base'),extra=TG.ornaments(f,id,prefix+'-motif');return{back:base.back+extra.back,front:base.front+extra.front};}
 const eyes=(id.startsWith('glasses-')&&f.pose.frameEyes)||f.pose.gadgetEyes||f.pose.eyes||[];if(!eyes.length)return{back:'',front:''};
 const pairs=f.pose.framePairs||f.pose.pairs||[eyes.length>1?[0,1]:[0]],main=eyes.slice(0,2),[l,r]=[main[0],main[1]||main[0]],angle=Math.atan2(r[1]-l[1],r[0]-l[0])*180/Math.PI;
 if(id.startsWith('glasses-')){
  const size=(e,spacing)=>TG.frameSize(f,e,eyes.indexOf(e),spacing);
  const silver=id==='glasses-silver',a=f.gadgetPalette?.metal||(silver?'#b7c5ce':'#bc9156'),b=f.gadgetPalette?.dark||(silver?'#6a7e8d':'#7e5b3b'),c=f.gadgetPalette?.light||(silver?'#edf3f4':'#e9d3a7'),gid=prefix+'-rim',lens=prefix+'-lens',sw=f.pose.frameStroke||(f.pose.human?2.7:3.4);
  let body=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="${c}"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${lens}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d6e9eb" stop-opacity=".08"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#a5c4cc" stop-opacity=".05"/></linearGradient></defs>`;
  const stroke=d=>`<path d="${d}" fill="none" stroke="${b}" stroke-width="${sw+1.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#${gid})" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  pairs.forEach((pair,pairIndex)=>{
   const visible=pair.map(n=>eyes[n]).filter(Boolean);if(!visible.length)return;const spacing=visible.length===2?Math.hypot(visible[1][0]-visible[0][0],visible[1][1]-visible[0][1]):null,pairAngle=visible.length===2?Math.atan2(visible[1][1]-visible[0][1],visible[1][0]-visible[0][0])*180/Math.PI:0;
   const endpoints=f.pose.frameTemples?.[pairIndex],cfg=f.pose.accessories?.heads?.[pairIndex]||f.pose.accessories||{};
   for(const [side,e]of [[-1,visible[0]],[1,visible[1]]]){if(!e)continue;const w=size(e,spacing)[0],x=e[0]+side*w*.95,y=e[1]-4;
    const custom=endpoints?.[side<0?'left':'right'];if(custom===null)continue;const tx=side<0?cfg.leftX:cfg.rightX,ty=side<0?cfg.leftY:cfg.rightY,point=custom||((tx!=null&&side*(tx-x)>0)?[tx,Math.min(y,ty-5)]:null);
    if(point)body+=stroke(`M${x} ${y}Q${(x+point[0])/2} ${(y+point[1])/2-2} ${point[0]} ${point[1]}`);
   }
   if(visible.length===2){const e1=visible[0],e2=visible[1],w1=size(e1,spacing)[0],w2=size(e2,spacing)[0],x1=e1[0]+w1*.94,x2=e2[0]-w2*.94,y1=e1[1]-2,y2=e2[1]-2;body+=stroke(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2-4} ${x2} ${y2}`);}
   for(const eye of visible){const[x,y]=eye,[w,h]=size(eye,spacing),shape=f.pose.frameShape==='oval'?`M${-w} 0a${w} ${h} 0 1 0 ${w*2} 0a${w} ${h} 0 1 0 ${-w*2} 0`:`M${-w*.86} ${-h*.66}Q${-w*.6} ${-h} 0 ${-h}Q${w*.82} ${-h} ${w*.95} ${-h*.55}L${w*.88} ${h*.51}Q${w*.62} ${h*.94} 0 ${h}Q${-w*.75} ${h*.97} ${-w*.94} ${h*.4}Z`;
    body+=`<g transform="translate(${x} ${y}) rotate(${pairAngle*.28})"><path d="${shape}" fill="url(#${lens})" stroke="${b}" stroke-width="${sw+1.6}" stroke-linejoin="round"/><path d="${shape}" fill="none" stroke="url(#${gid})" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${-w*.66} ${-h*.66}Q${-w*.2} ${-h*.84} ${w*.22} ${-h*.69}" fill="none" stroke="${c}" stroke-opacity=".8" stroke-width="${Math.max(.8,sw*.3)}" stroke-linecap="round"/></g>`;
   }
  });return{back:'',front:body};
 }
 if(id.startsWith('headphones-')){
  if(f.pose.accessories?.heads){const all=f.pose.accessories.heads.map((head,n)=>accessoryGraphics({pose:{...f.pose,eyes:head.eyes,accessories:head,frameEyes:null,gadgetEyes:null}},id,prefix+'-head-'+n));return{back:all.map(g=>g.back).join(''),front:all.map(g=>g.front).join('')};}
  const fit=TG.headphoneFit(f);if(!fit)return{back:'',front:''};const {cfg,cx,cy,cup,x1,x2,y1,y2,top,knots,angle}=fit,plum=id==='headphones-plum',dark=f.gadgetPalette?.dark||(plum?'#50415e':'#254a51'),mid=f.gadgetPalette?.accent||(plum?'#9b80a6':'#668f91'),light=f.gadgetPalette?.light||(plum?'#d2bfd9':'#b4d2cc'),gid=prefix+'-cup';
  const defs=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".4" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`;

  let arch=`M${knots[0][0]} ${knots[0][1]}`;for(let i=0;i<knots.length-1;i++){const p0=knots[Math.max(0,i-1)],p1=knots[i],p2=knots[i+1],p3=knots[Math.min(knots.length-1,i+2)];arch+=`C${p1[0]+(p2[0]-p0[0])/6} ${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6} ${p2[1]-(p3[1]-p1[1])/6} ${p2[0]} ${p2[1]}`;}
  const band=`<path d="${arch}" fill="none" stroke="#283f49" stroke-width="${cup*.78}" stroke-linecap="round"/><path d="${arch}" fill="none" stroke="url(#${gid})" stroke-width="${cup*.54}" stroke-linecap="round"/><path d="${arch}" fill="none" stroke="${light}" stroke-opacity=".6" stroke-width="${Math.max(2,cup*.1)}" stroke-linecap="round"/>`;let back=defs+(cfg.bandFront?'':band),front=cfg.bandFront?band:'';
  fit.cups.forEach(({x,y,side,far,c,rx,ry,angle:cupAngle})=>{
   const g=`<g transform="translate(${x} ${y}) rotate(${cupAngle})"><path d="M${-side*c*.2} ${-ry}Q${side*c*.95} ${-ry*.95} ${side*c*.99} 0L${side*c*.7} ${ry*.7}" fill="none" stroke="#41535b" stroke-width="${c*.23}" stroke-linecap="round"/><rect x="${-rx}" y="${-ry}" width="${rx*2}" height="${ry*2}" rx="${c*.76}" fill="#26373c" stroke="#213137" stroke-width="${Math.max(2,c*.1)}"/><rect x="${-rx+c*.14+side*c*.05}" y="${-ry+c*.16}" width="${rx*2-c*.28}" height="${ry*2-c*.32}" rx="${c*.62}" fill="url(#${gid})" stroke="${dark}" stroke-width="${Math.max(1.5,c*.08)}"/><path d="M${-c*.42} ${-c*.74}Q${-c*.64} ${-c*.12} ${-c*.38} ${c*.56}" fill="none" stroke="${light}" stroke-opacity=".7" stroke-width="${c*.12}" stroke-linecap="round"/></g>`;
   if(far)back+=g;else front+=g;
  });return{back,front};
 }
 return{back:'',front:''};
}
function neckwearGraphics(f,id,prefix){if(TG.item(id))return TG.neckwear(f,id,prefix);
 if(!['neckwear-laurel','neckwear-disco'].includes(id)||!f.pose.neckwear)return '';const {x,y,width:w,drop:d,radius:r}=f.pose.neckwear,gold=id==='neckwear-laurel',gid=prefix+'-metal',shade=gold?'#9a6e31':'#7c95aa',light=gold?'#ffe9a8':'#f0fcff',mid=gold?'#d5af59':'#bbc7db',cy=y+d,left=f.pose.neckwear.left||[x-w/2,y],right=f.pose.neckwear.right||[x+w/2,y];
 let out=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></linearGradient><clipPath id="${prefix}-disc"><circle cx="${x}" cy="${cy+r*.8}" r="${r*.9}"/></clipPath></defs><path d="M${left[0]} ${left[1]}Q${(left[0]+x)/2} ${cy+8} ${x} ${cy}Q${(right[0]+x)/2} ${cy+8} ${right[0]} ${right[1]}" fill="none" stroke="#6e614b" stroke-width="6" stroke-linecap="round"/><path d="M${left[0]} ${left[1]}Q${(left[0]+x)/2} ${cy+8} ${x} ${cy}Q${(right[0]+x)/2} ${cy+8} ${right[0]} ${right[1]}" fill="none" stroke="url(#${gid})" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x}" cy="${cy+2}" r="${r*.18}" fill="none" stroke="${shade}" stroke-width="3"/><circle cx="${x}" cy="${cy+r*.8}" r="${r}" fill="url(#${gid})" stroke="#665a49" stroke-width="2.5"/>`;
 if(gold){out+=`<circle cx="${x}" cy="${cy+r*.8}" r="${r*.78}" fill="#c79c45" stroke="#f9dfa1" stroke-width="1.5"/><path d="M${x-r*.4} ${cy+r*1.1}Q${x-r*.75} ${cy+r*.5} ${x-r*.2} ${cy+r*.22}M${x+r*.4} ${cy+r*1.1}Q${x+r*.75} ${cy+r*.5} ${x+r*.2} ${cy+r*.22}" fill="none" stroke="#fff0bb" stroke-width="2.5"/>`;for(const side of[-1,1])for(let n=0;n<3;n++)out+=`<ellipse cx="${x+side*r*(.4-.06*n)}" cy="${cy+r*(.9-.2*n)}" rx="${r*.14}" ry="${r*.08}" fill="#fbe7a5" transform="rotate(${side*35} ${x+side*r*(.4-.06*n)} ${cy+r*(.9-.2*n)})"/>`;}
 else{out+=`<g clip-path="url(#${prefix}-disc)" fill="none" stroke="#748899" stroke-width="1.1"><ellipse cx="${x}" cy="${cy+r*.8}" rx="${r*.45}" ry="${r}"/><path d="M${x} ${cy-r*.2}v${r*2}M${x-r} ${cy+r*.8}h${r*2}M${x-r} ${cy+r*.4}Q${x} ${cy+r*.65} ${x+r} ${cy+r*.4}M${x-r} ${cy+r*1.2}Q${x} ${cy+r*.95} ${x+r} ${cy+r*1.2}"/></g><path d="M${x-r*.3} ${cy+r*.1}l${r*.1} ${r*.2}l${r*.2} ${r*.1}l${-r*.2} ${r*.1}l${-r*.1} ${r*.2}l${-r*.1} ${-r*.2}l${-r*.2} ${-r*.1}l${r*.2} ${-r*.1}Z" fill="#fff"/>`;}
 return out;
}
function starMarkup(f,l){if(l.eyes!=='star')return '';return(f.pose.eyes||[]).map(([x,y,rx,ry])=>{const s=Math.max(2,Math.min(4,rx*.24)),cx=x+rx*.35,cy=y-ry*.3;return `<path class="sparkle" d="M${cx} ${cy-s*1.6}L${cx+s*.45} ${cy-s*.4}L${cx+s*1.4} ${cy}L${cx+s*.4} ${cy+s*.4}L${cx} ${cy+s*1.5}L${cx-s*.35} ${cy+s*.35}L${cx-s*1.4} ${cy}L${cx-s*.4} ${cy-s*.4}Z"/>`}).join('')}
function sceneSvg(f,l,url,view){const n='mod-'+(++svgSerial),crop=view==='bust'&&f.pose.crop?f.pose.crop:[0,0,1254,1254],head=itemById(l.headwear,f.id),glasses=accessoryGraphics(f,l.glasses,n+'-g'),phones=accessoryGraphics(f,l.headphones,n+'-p'),neck=neckwearGraphics(f,l.neckwear,n+'-neck'),balloon=sceneItem('balloon',l.balloon),companion=sceneItem('companion',l.companion),bg=sceneItem('background',l.background);let layers='';for(const slot of ['outfit','neckwear','golden-hooves','golden-wingtips'])layers+=layerMarkup(itemById(l[slot],f.id),n+'-'+slot);
 const arrangement=companion?window.DiscoCompanionLayout.layout(D.geometry[f.layoutAsset||f.baseAsset],crop,D.geometry[companion.asset],{view:view,figure:f.id}):null,balloonPlacement=balloon&&arrangement?window.DiscoCompanionLayout.balloonPlacement(arrangement,f.pose.frameEyes||f.pose.eyes,view):null;const transform=arrangement?arrangement.characterTransform:balloon?'translate(-20 180) scale(.82)':bg&&view==='full'?'translate(62 105) scale(.9)':view==='full'&&f.pose.stageScale?'translate(62.7 62.7) scale(.9)':'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1254 1254" role="img" aria-label="${esc(f.name)} · ${view==='full'?'ganze Figur':'Porträt'} · Ausstattung" data-scene="${esc(f.id)}"><rect width="1254" height="1254" rx="40" fill="${esc(window.DiscoClub.CATALOG.find(i=>i.id===l.background)?.color||'#e8f1ee')}"/>${window.DiscoSceneGadgets.background(bg,D.images,n)}<g data-layer="character" transform="${transform}"><svg x="0" y="0" width="1254" height="1254" viewBox="${crop.join(' ')}" overflow="hidden"><g data-layer="headphones-back">${phones.back}</g><image data-layer="base" href="${url}" x="0" y="0" width="1254" height="1254"/><g data-layer="separate-clothing">${layers}</g><g data-layer="neckwear">${neck}</g><g data-layer="headwear" transform="${f.pose.headwearOffset?'translate('+f.pose.headwearOffset.join(' ')+')':''}">${layerMarkup(head,n+'-head',f)}</g><g data-layer="glasses">${glasses.front}</g><g data-layer="headphones-front">${phones.front}</g><g data-layer="eye-special">${starMarkup(f,l)}</g></svg></g>${window.DiscoSceneGadgets.balloon(balloon,n+'-balloon',{companion:!!companion,placement:balloonPlacement})}${companion?`<image data-companion="${esc(companion.id)}" href="${imagePath(companion.asset)}" x="${arrangement.rect[0]}" y="${arrangement.rect[1]}" width="${arrangement.rect[2]}" height="${arrangement.rect[3]}" preserveAspectRatio="xMidYMid meet"/>`:''}</svg>`;
}

function prepare(a){const original=D.figures.find(f=>f.id===a.figure)||D.figures.find(f=>f.id==='wolf'),outfit=itemById(a.outfit,original.id),head=itemById(a.headwear,original.id),base=outfit?.outfitBaseAsset||((head||a.headwear==='headwear-bare')&&original.cleanBaseAsset?original.cleanBaseAsset:original.baseAsset);const f={...original,layoutAsset:base,pose:{...original.pose,...(base===original.cleanBaseAsset?original.pose.cleanPose||{}:{}),...(outfit?.modelPose||{})}};
 const l={...a,hair:(a.hairDye||'hair-original').replace('hair-',''),eyes:(a.eyes||'eyes-original').replace(/^(eyes|iris)-/,''),headwear:head?.id||null,glasses:a.glasses==='glasses-none'?null:a.glasses,headphones:a.headphones==='headphones-none'?null:a.headphones};
 if(a.accessory==='glasses-round'&&!l.glasses)l.glasses='glasses-honey';if(a.accessory==='glasses-star'&&!l.glasses)l.glasses='glasses-silver';if(a.accessory==='headphones'&&!l.headphones)l.headphones='headphones-teal';
 l.legacyOutfit=!outfit&&a.outfit!=='outfit-basic'?a.outfit:null;
 return{f,l,base,variant:l.hair!=='original'||l.eyes!=='original'||!!l.legacyOutfit||['golden-hooves','golden-wingtips'].some(slot=>itemById(l[slot],f.id)?.maskAsset)};
}
function render(a,options={}){a={...window.DiscoClub.defaultAvatar(),...a};if(!window.DiscoClub.RELEASED_FIGURES.has(a.figure))a.figure='wolf';const {f,l,base,variant}=prepare(a),view=options.full?'full':'bust',config=esc(JSON.stringify(a));return sceneSvg(f,l,imagePath(base),view).replace(/<image /g,'<image crossorigin="anonymous" ').replace('<svg xmlns=',`<svg class="avatar-art" data-avatar-look="${config}" ${options.full?'':'tabindex="0"'} xmlns=`).replace('data-layer="base"',`data-layer="base" ${variant?`data-avatar-image="${config}"`:''}`);}
let visible,queued=false;
function hydrate(root=document){for(const node of root.querySelectorAll('svg[data-avatar-look][tabindex]'))if(node.closest('button'))node.removeAttribute('tabindex');for(const image of root.querySelectorAll('image[data-avatar-image]:not([data-ready])')){image.dataset.ready='true';if(visible)visible.observe(image.closest('svg[data-avatar-look]'));else hydrateImage(image);}}
async function hydrateImage(node){try{const a=JSON.parse(node.dataset.avatarImage),{f,l,base}=prepare(a),result=await renderVariant(f,l,base);if(node.isConnected){node.setAttribute('href',result.url);node.dataset.renderReady='true';}}catch{if(node.isConnected)node.dataset.renderReady='error';}}
function open(a,name='',options={}){const f=D.figures.find(f=>f.id===a.figure);if(!f)return;document.getElementById('avatar-dialog-name').textContent=name||f.name;document.getElementById('avatar-dialog-info').textContent=window.DiscoFigures.find(x=>x.id===f.id)?.info||'';const picture=document.getElementById('avatar-dialog-picture');picture.innerHTML=render(a,{full:true});hydrate(picture);for(const node of picture.querySelectorAll('image[data-avatar-image]'))hydrateImage(node);const dialog=document.getElementById('avatar-dialog');for(const rarity of ['bronze','silver','gold','holo','mythic'])dialog.classList.toggle('dc-rarity-'+rarity,options.cardRarity===rarity);dialog.classList.toggle('dc-card-view',!!options.cardRarity);dialog.showModal();}
function ready(){const dialog=document.createElement('dialog');dialog.id='avatar-dialog';dialog.className='avatar-dialog';dialog.innerHTML='<div class="avatar-dialog-top"><h2 id="avatar-dialog-name"></h2><button type="button" class="button secondary" id="avatar-dialog-close">Schließen</button></div><div id="avatar-dialog-picture"></div><p class="field-help" id="avatar-dialog-info"></p>';document.body.append(dialog);document.getElementById('avatar-dialog-close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 visible=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){visible.unobserve(entry.target);for(const node of entry.target.querySelectorAll('image[data-avatar-image]'))hydrateImage(node);}},{rootMargin:'100px'});
 const click=e=>{const svg=e.target.closest('svg[data-avatar-look]');if(!svg||svg.closest('.figure-choice,.shop-item,#topbar-club'))return;open(JSON.parse(svg.dataset.avatarLook),svg.closest('[data-player-name]')?.dataset.playerName||'');};document.addEventListener('click',click);document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('svg[data-avatar-look]')){e.preventDefault();click(e);}});new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;hydrate();});}}).observe(document.body,{childList:true,subtree:true});hydrate();}
window.DiscoAvatarArt={has:id=>D.figures.some(f=>f.id===id),render,open,registry:ART,eyeColours:EYES,hydrate};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
