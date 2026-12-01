/* Irisfärbung aus lokalen Farbinseln; Pupillen und Lichtreflexe bleiben erhalten.
 * Die Ellipse begrenzt nur die Suche und wird nicht als Farbmaske ausgemalt.
 * Warme Inseln brauchen einen goldenen Kern nahe dem Anker, damit Haut/Fell
 * nicht als Iris gelten. Bei kleinen menschlichen Augen wird ein verbundener
 * Unterlidrand am Farbkern abgeschnitten. Ferniris-Anker dürfen leicht versetzt sein. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoIrisColor=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
function family(r,g,b,f){const hi=Math.max(r,g,b),lo=Math.min(r,g,b),lum=.2126*r+.7152*g+.0722*b;if(hi<52||lum<48||lum>218)return false;const sat=(hi-lo)/Math.max(1,hi);
 if(f==='blue')return sat>.07&&b>=r*.99&&b>=g*.98&&b-r>1;
 if(f==='green')return sat>.25&&g>r*.86&&g>b*1.35;
 if(f==='grey')return hi-lo<32&&Math.abs(r-g)<12&&Math.abs(g-b)<14&&lum>54&&lum<218;
 return lum>60&&sat>.28&&r>g*1.13&&g>b*1.20&&r-g>12;
}
function mask(pixels,width,height,eye,pose={}){const[cx,cy,rx,ry]=eye,padX=Math.max(12,Math.ceil(rx*2.15+3)),padY=Math.max(12,Math.ceil(ry*2.0+3)),left=Math.max(0,Math.floor(cx-padX)),top=Math.max(0,Math.floor(cy-padY)),right=Math.min(width,Math.ceil(cx+padX)),bottom=Math.min(height,Math.ceil(cy+padY)),w=right-left,h=bottom-top,candidates=new Uint8Array(w*h),chosen=new Set(),f=pose.irisFamily||'amber';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=((top+y)*width+left+x)*4,dx=(left+x-cx)/Math.max(rx*1.9,4),dy=(top+y-cy)/Math.max(ry*1.75,4);if(dx*dx+dy*dy<=1&&pixels[n+3]>160&&family(pixels[n],pixels[n+1],pixels[n+2],f))candidates[y*w+x]=1;}
 const parts=[];
 for(let start=0;start<candidates.length;start++){if(candidates[start]!==1)continue;candidates[start]=2;const queue=[start],part=[];let minX=w,minY=h,maxX=0,maxY=0,nearest=Infinity,coreNearest=Infinity,coreRatios=[],coreBox=[Infinity,Infinity,-Infinity,-Infinity];
  while(queue.length){const k=queue.pop(),x=k%w,y=Math.floor(k/w);part.push(k);const pi=((top+y)*width+left+x)*4,pr=pixels[pi],pg=pixels[pi+1],pb=pixels[pi+2],ph=Math.max(pr,pg,pb),pl=Math.min(pr,pg,pb),dist=((left+x-cx)/Math.max(rx,4))**2+((top+y-cy)/Math.max(ry,4))**2;if(pg>pb*1.62&&(ph-pl)/Math.max(ph,1)>.40){coreRatios.push(pg/Math.max(pb,1));coreBox=[Math.min(coreBox[0],left+x),Math.min(coreBox[1],top+y),Math.max(coreBox[2],left+x),Math.max(coreBox[3],top+y)];coreNearest=Math.min(coreNearest,dist);}minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);nearest=Math.min(nearest,((left+x-cx)/Math.max(rx,4))**2+((top+y-cy)/Math.max(ry,4))**2);for(const n of[x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&candidates[n]===1){candidates[n]=2;queue.push(n);}}
  if(part.length<Math.max(3,rx*ry*.06)||nearest>.75||maxX-minX>rx*3.5+3||maxY-minY>ry*3.3+3)continue;if(f==='amber'&&(coreRatios.length<3||coreNearest>.9))continue;const bounds=f==='amber'&&pose.human?[coreBox[0]-1,coreBox[1]-1,coreBox[2]+1,coreBox[3]]:null;parts.push({part,nearest,bounds});
 }
 for(const c of parts)for(const k of c.part){const n=((top+Math.floor(k/w))*width+left+k%w)*4;const x=left+k%w,y=top+Math.floor(k/w);if(c.bounds&&(x<c.bounds[0]||y<c.bounds[1]||x>c.bounds[2]||y>c.bounds[3]))continue;chosen.add(n);}
 return chosen;
}
function recolor(pixels,width,height,pose,hex){if(!hex||!pose.eyes?.length)return{changed:0,indices:[]};const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),targetLum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2],indices=new Set();for(const eye of pose.eyes)for(const n of mask(pixels,width,height,eye,pose))indices.add(n);
 for(const n of indices){const lum=.2126*pixels[n]+.7152*pixels[n+1]+.0722*pixels[n+2],scale=Math.max(.24,Math.min(1.7,lum/Math.max(40,targetLum)));for(let k=0;k<3;k++)pixels[n+k]=Math.round(Math.min(245,rgb[k]*scale));}
 return{changed:indices.size,indices:[...indices]};
}
return{family,mask,recolor};});
