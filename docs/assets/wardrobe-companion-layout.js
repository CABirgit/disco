/* Anordnung nach sichtbaren Konturen; verändert keine Zeichnung. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoCompanionLayout=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const SIZE=1254,GROUND=1116;
function projection(profile,crop){const [x,y,w,h]=crop,k=SIZE/Math.max(w,h),ox=(SIZE-k*w)/2-k*x,oy=(SIZE-k*h)/2-k*y,rows=[];let left=SIZE,right=0,top=SIZE,bottom=0;
 for(const row of profile.rows){const y0=Math.max(0,oy+row[0]*k),y1=Math.min(SIZE,oy+Math.min(profile.height,row[0]+profile.step)*k),l=Math.max(0,ox+row[1]*k),r=Math.min(SIZE,ox+row[2]*k);if(y1<=y0||r<=l)continue;rows.push([y0,y1,l,r]);left=Math.min(left,l);right=Math.max(right,r);top=Math.min(top,y0);bottom=Math.max(bottom,y1);}
 return {rows,bbox:[left,top,right,bottom],k,ox,oy};}
function candidate(main,buddy,s,side,elementSide,footOverlap){const z=elementSide/Math.max(buddy.width,buddy.height),ty=GROUND-s*main.bbox[3],tx=side==='right'?20-s*main.bbox[0]:1214-s*main.bbox[2];if(ty+s*main.bbox[1]<28)return null;const edge=Array(SIZE).fill(side==='right'?-Infinity:Infinity);
 for(const [a,b,l,r] of main.rows){for(let y=Math.max(0,Math.floor(ty+a*s)-1);y<Math.min(SIZE,Math.ceil(ty+b*s)+1);y++)edge[y]=side==='right'?Math.max(edge[y],tx+r*s):Math.min(edge[y],tx+l*s);}
 const by=GROUND-z*buddy.bbox[3];let bx=side==='right'?-Infinity:Infinity;
 for(const [y,l,r] of buddy.rows){for(let yy=Math.max(0,Math.floor(by+y*z)-1);yy<Math.min(SIZE,Math.ceil(by+(y+buddy.step)*z)+1);yy++){if(!Number.isFinite(edge[yy]))continue;const gap=footOverlap&&yy>=1036?-12:14;bx=side==='right'?Math.max(bx,edge[yy]+gap-l*z):Math.min(bx,edge[yy]-gap-r*z);}}
 if(!Number.isFinite(bx))bx=side==='right'?tx+main.bbox[2]*s+14-z*buddy.bbox[0]:tx+main.bbox[0]*s-14-z*buddy.bbox[2];
 const visible=[bx+buddy.bbox[0]*z,by+buddy.bbox[1]*z,bx+buddy.bbox[2]*z,GROUND];if(visible[0]<20||visible[2]>1214)return null;
 return {scale:s,translate:[tx,ty],characterTransform:`translate(${tx} ${ty}) scale(${s})`,rect:[bx,by,elementSide,elementSide],visibleBBox:visible,side,footOverlap:!!footOverlap,projection:main};}
function layout(profile,crop,buddy,options={}){if(!profile||!buddy)return null;const main=projection(profile,crop),max=options.view==='bust'?.87:.9;for(let n=0;n<36;n++){const s=+(max-n*.01).toFixed(2);for(const size of s>=.8?[380]:[380,360])for(const side of ['right','left']){const result=candidate(main,buddy,s,side,size,false);if(result)return result;}if(options.view!=='bust'&&!['snake','cetus','whale'].includes(options.figure))for(const side of ['right','left']){const result=candidate(main,buddy,s,side,s>=.8?380:360,true);if(result)return result;}}throw Error('Begleiteranordnung benötigt eine eigene Passform.');}
function balloonPlacement(layout,eyes,view){if(!layout)return null;const p=layout.projection,s=layout.scale,[tx,ty]=layout.translate,guards=(eyes||[]).map(([x,y])=>[tx+s*(p.ox+p.k*(x-60)),ty+s*(p.oy+p.k*(y-80)),tx+s*(p.ox+p.k*(x+60)),ty+s*(p.oy+p.k*(y+120))]);if(view==='bust'){const [l,t,r,b]=p.bbox;guards.push([tx+s*l,ty+s*t,tx+s*r,ty+s*(t+(b-t)*.6)]);}
 const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 // All native balloon forms (including rings/bunches) fit inside this source box.
 for(const width of [214,180,140,100])for(const side of ['right','left']){const height=270,z=Math.min(width/430,height/450),x=side==='right'?1214-430*z:20,y=30,box=[x,y,x+430*z,y+450*z];if(guards.some(g=>overlap(box,g)))continue;return {scale:z,tx:x-850*z,ty:y-100*z,side,bbox:box,guards};}
 throw Error('Ballonposition benötigt eine eigene Passform.');}
return {layout,projection,balloonPlacement};});
