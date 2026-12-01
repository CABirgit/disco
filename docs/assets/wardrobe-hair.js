/* Private Vorschau. Haarmasken müssen je Figur geprüft werden. */
(()=>{'use strict';
const masks={
 mars:{family:'brown',mean:72,paths:[[[520,0],[730,0],[730,120],[701,101],[688,82],[676,69],[660,62],[646,63],[638,61],[625,65],[618,78],[611,67],[601,61],[589,68],[581,73],[577,83],[577,102],[577,117],[579,134],[573,124],[566,113],[557,110],[550,113],[548,124],[554,137],[568,145],[580,148],[575,176],[555,177],[532,147],[520,100]]]},
 caesar:{family:'grey',mean:135,paths:[[[529,54],[551,17],[603,0],[670,5],[710,28],[730,62],[727,102],[710,110],[693,87],[691,52],[661,38],[635,40],[612,26],[591,54],[577,95],[580,130],[561,138],[539,103]]]},
 medusa:{family:'green',mean:128,paths:[[[330,0],[860,0],[860,334],[330,334]]]}
};
const colours=[{id:'original',name:'Original',hex:null,free:true},{id:'black',name:'Schwarz',hex:'#35303c',free:true},{id:'brown',name:'Kastanienbraun',hex:'#79523b',free:true},{id:'blond',name:'Honigblond',hex:'#d6b674',free:true},{id:'red',name:'Kupferrot',hex:'#b9653c',free:true},{id:'grey',name:'Silbergrau',hex:'#aaa7b0',free:true},{id:'violet',name:'Amethyst',hex:'#8e69b0',free:false},{id:'teal',name:'Türkis',hex:'#49978f',free:false},{id:'rose',name:'Rosé',hex:'#c57d9c',free:false}];
const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function render(image,figure,colourId='original'){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1254;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,1254,1254);
 const meta=masks[figure],colour=colours.find(c=>c.id===colourId);if(!meta||!colour?.hex)return {canvas,changed:0};
 const region=document.createElement('canvas');region.width=region.height=1254;const rc=region.getContext('2d');rc.fillStyle='white';for(const polygon of meta.paths){rc.beginPath();polygon.forEach(([x,y],i)=>i?rc.lineTo(x,y):rc.moveTo(x,y));rc.closePath();rc.fill();}
 const rd=rc.getImageData(0,0,1254,1254).data,im=ctx.getImageData(0,0,1254,1254),d=im.data,target=[1,3,5].map(i=>parseInt(colour.hex.slice(i,i+2),16));let changed=0;
 for(let n=0;n<d.length;n+=4){if(rd[n+3]<250||d[n+3]<180)continue;const r=d[n],g=d[n+1],b=d[n+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);if(hi<44)continue;
  const accepted=meta.family==='green'?g>=r*.94&&g>b*1.08:meta.family==='grey'?hi-lo<60&&hi<205:r>g*1.1&&r<210&&r/g<1.9&&g>b*1.03&&g/b<1.9;
  if(!accepted)continue;
  const scale=Math.pow(Math.max(.12,lum(r,g,b)/meta.mean),.72);for(let i=0;i<3;i++)d[n+i]=Math.min(255,Math.round(target[i]*scale));changed++;
 }
 ctx.putImageData(im,0,0);return {canvas,changed};
}
window.DiscoHairWorkshop={render,colours,masks};
})();
