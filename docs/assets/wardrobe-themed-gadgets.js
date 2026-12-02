/* Individuell passende Motive im bestehenden SVG-Gadgetsystem. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoThemedGadgets=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
let catalogue=[];
const register=items=>{catalogue=items||[];};
const item=id=>catalogue.find(i=>i.id===id);
function eligible(i,f){return !!i&&i.figure===f.id;}
function symbol(m,prefix,metal='#d6ac54',accent='#398c91'){
 const dark='#574838',light='#fff0bb',g=prefix+'-gold';let body='';
 if(m==='ankh')body='<ellipse cx="0" cy="-16" rx="9" ry="12"/><path d="M0-3V27M-15 7H15"/>';
 else if(m==='scarab')body='<path d="M-8-7Q-27-23-33-10L-12 5M8-7Q27-23 33-10L12 5" fill="'+accent+'"/><ellipse cy="4" rx="12" ry="17" fill="'+accent+'"/><path d="M0-10V20M-10-7L-17-13M10-7L17-13"/><circle cy="-18" r="7" fill="'+metal+'"/>';
 else if(m==='horus')body='<path d="M-29 0Q-5-23 25-2Q1 13-27 0Z" fill="'+accent+'"/><circle cx="-1" cy="-2" r="6" fill="'+dark+'"/><path d="M-24-9Q0-25 29-8M-5 9L-8 22M8 8Q28 26 19 29Q13 30 15 24"/>';
 else if(m==='cat')body='<path d="M-17 11Q-21-3-15-20L-5-11Q0-14 6-10L17-19Q23-1 16 11Q0 24-17 11Z" fill="'+accent+'"/><path d="M-10 2L-5 0M6 0L11 2M0 5V11M-5 13Q0 17 5 13"/>';
 else if(m==='laurel')body='<path d="M-18 25Q-26 3-10-20M18 25Q26 3 10-20"/><path d="M-18 15Q-34 7-25 1Q-13 3-18 15M-19 0Q-27-15-17-16Q-9-9-19 0M-12-13Q-16-29-5-27Q1-20-12-13M18 15Q34 7 25 1Q13 3 18 15M19 0Q27-15 17-16Q9-9 19 0M12-13Q16-29 5-27Q-1-20 12-13" fill="'+accent+'"/>';
 else if(m==='flower')body='<g fill="'+accent+'"><ellipse cy="-13" rx="8" ry="13"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(72)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(144)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(216)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(288)"/></g><circle r="8" fill="'+metal+'"/>';
 else if(m==='bull')body='<path d="M-13-7Q-34-11-29-29Q-21-17-7-19M13-7Q34-11 29-29Q21-17 7-19" fill="'+metal+'"/><path d="M-16-10Q0-21 16-10L12 15Q0 28-12 15Z" fill="'+accent+'"/><path d="M-10 15H10M-8-1H-5M5-1H8"/>';
 else if(m==='shield')body='<path d="M0-29L25-19V3Q22 21 0 32Q-22 21-25 3V-19Z" fill="'+accent+'"/><path d="M0-19L16-13V3Q12 17 0 23Q-12 17-16 3V-13Z"/><path d="M0-15V21M-12 1H12"/>';
 else if(m==='lyre')body='<path d="M-24-27Q-10-26-16-10L-12 18Q0 31 12 18L16-10Q10-26 24-27" fill="none" stroke-width="6"/><path d="M-18-14H18M-10-11V18M-3-11V22M4-11V22M11-11V17"/>';
 else if(m==='anchor')body='<circle cy="-23" r="7"/><path d="M0-15V28M-14-6H14M-26 7Q-26 27 0 29Q26 27 26 7M-32 11L-26 2L-18 11M32 11L26 2L18 11"/>';
 else if(m==='weave')body='<path d="M-25-24H25V27H-25Z" fill="'+accent+'"/><path d="M-17-20V23M-8-20V23M1-20V23M10-20V23M19-20V23M-21-13H22M-21-3H22M-21 7H22M-21 17H22" stroke="'+metal+'" stroke-width="2"/>';
 else if(m==='gear')body='<path d="M-7-28H7L10-21L18-18L26-20L32-9L26-2V7L30 13L23 24L15 22L8 27L6 34H-7L-10 27L-18 23L-26 25L-32 13L-26 7V-2L-31-9L-24-21L-16-19L-10-22Z" fill="'+accent+'"/><circle cy="3" r="12" fill="'+metal+'"/><circle cy="3" r="4" fill="'+accent+'"/>';
 else if(m==='feather')body='<path d="M-21 27Q-27-13 17-31Q34-2 2 17Z" fill="'+accent+'"/><path d="M-25 33L17-26M-15 13L0 12M-9 2L10 0M-6 7L-9-7M2-3L0-17"/>';
 else body='<path d="M0-27L8-8L28-6L12 8L17 28L0 17L-17 28L-12 8L-28-6L-8-8Z" fill="'+accent+'"/>';
 return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${metal}"/><stop offset="1" stop-color="#94713a"/></linearGradient></defs><g stroke="${dark}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="url(#${g})">${body}</g>`;
}
function frameSize(f,eye,index,spacing){const custom=f.pose.frameSizes?.[index];if(custom)return custom;const w=Math.min(Math.max(eye[2]*1.85,eye[3]*1.6),spacing?spacing*.4:Infinity);return[w,Math.min(Math.max(eye[3]*1.35,eye[2]*1.3),w*.9)];}
function headphoneFit(f){const eyes=f.pose.gadgetEyes||f.pose.eyes||[];if(!eyes.length)return null;const l=eyes[0],r=eyes[1]||l,angle=Math.atan2(r[1]-l[1],r[0]-l[0])*180/Math.PI,cfg=f.pose.accessories||{},cx=(l[0]+r[0])/2+(cfg.offsetX||0),cy=(l[1]+r[1])/2+(cfg.offsetY||0),width=cfg.width||Math.max(180,r[0]-l[0]+160),rise=cfg.rise||170,cup=cfg.cup||23,x1=cfg.leftX??cx-width/2,x2=cfg.rightX??cx+width/2,y1=cfg.leftY??cy+(cfg.leftDy??4),y2=cfg.rightY??cy+(cfg.rightDy??-8),top=cfg.top??cy-rise,span=x2-x1,knots=cfg.bandKnots||[[x1,y1-cup*.4],[x1+span*.1,top+(cy-top)*.22],[(x1+x2)/2,top],[x2-span*.1,top+(cy-top)*.22],[x2,y2-cup*.4]];
 const cups=[[x1,y1,-1],[x2,y2,1]].map(([x,y,side],n)=>{const far=cfg.behind===(side<0?'left':'right'),c=cfg.cupSizes?.[n]??cup*(far?.86:1.16);return{x,y,side,far,c,rx:c*.94,ry:c*1.28,angle:angle*.25+side*7};});return{cfg,cx,cy,cup,x1,x2,y1,y2,top,knots,angle,cups};}
function palette(id){return item(id)?.palette;}
function ornaments(f,id,prefix){const i=item(id);if(!eligible(i,f))return {back:'',front:''};let back='',front='';const p=i.palette;
 if(i.slot==='glasses'){
  const eyes=f.pose.frameEyes||f.pose.gadgetEyes||f.pose.eyes;if(!eyes?.length)return{back,front};
  const spacing=eyes.length>1?Math.hypot(eyes[1][0]-eyes[0][0],eyes[1][1]-eyes[0][1]):null,angle=eyes.length>1?Math.atan2(eyes[1][1]-eyes[0][1],eyes[1][0]-eyes[0][0])*.28:0;
  for(const [n,e]of eyes.slice(0,2).entries()){const side=n===0?-1:1,[w,h]=frameSize(f,e,n,spacing),dx=side*w*.95,dy=-h*.18,x=e[0]+dx*Math.cos(angle)-dy*Math.sin(angle),y=e[1]+dx*Math.sin(angle)+dy*Math.cos(angle);front+=`<g transform="translate(${x} ${y}) scale(.14)">${symbol(i.motif,prefix+'-'+n,p.metal,p.accent)}</g>`;}
 }else if(i.slot==='headphones'){
  const fit=headphoneFit(f);if(!fit)return{back,front};
  for(const [n,c]of fit.cups.entries()){const mark=`<g transform="translate(${c.x} ${c.y}) rotate(${c.angle}) scale(${c.c/49})">${symbol(i.motif,prefix+'-'+n,p.metal,p.accent)}</g>`;if(c.far)back+=mark;else front+=mark;}
  // Decorative cat ears attach to actual band points, including custom curves.
  if(i.motif==='cat')for(const [x,y]of[fit.knots[1],fit.knots[fit.knots.length-2]])back+=`<path d="M${x-10} ${y+4}q-5-21 4-29l15 27Z" fill="${p.accent}" stroke="#574838" stroke-width="3"/>`;

 }
 return{back,front};}
function neckwear(f,id,prefix){const i=item(id),n=f.pose.neckwear;if(!eligible(i,f)||!n)return'';const p=i.palette,x=n.x,y=n.y,cy=y+n.drop,r=n.radius||22,left=n.left||[x-n.width/2,y],right=n.right||[x+n.width/2,y];
 return `<g data-themed-gadget="${id}"><path d="M${left[0]} ${left[1]}Q${x-n.width*.21} ${cy+7} ${x} ${cy}Q${x+n.width*.21} ${cy+7} ${right[0]} ${right[1]}" fill="none" stroke="#574838" stroke-width="6"/><path d="M${left[0]} ${left[1]}Q${x-n.width*.21} ${cy+7} ${x} ${cy}Q${x+n.width*.21} ${cy+7} ${right[0]} ${right[1]}" fill="none" stroke="${p.metal}" stroke-width="3"/><circle cx="${x}" cy="${cy+3}" r="4" stroke="#574838" fill="${p.metal}" stroke-width="2"/><g transform="translate(${x} ${cy+r}) scale(${r/31})">${symbol(i.motif,prefix,p.metal,p.accent)}</g></g>`;
}
function headwear(f,i,prefix){if(!eligible(i,f))return'';const h=f.pose.headwear;if(!h)return'';const p=i.palette,w=h.width||150,k=w/160,g=prefix+'-band-metal',curve='M-75-12Q0 10 75-8';let decoration='';
 // h.x/h.y locate the front centre of the fitted circlet. Its sides rise
 // around the temples; a narrow rounded band follows the head's curvature.
 if(i.motif==='horus')decoration=`<path d="M0-6Q-27-23-51-18L-44-4L-8 5M0-6Q27-23 51-18L44-4L8 5" fill="${p.accent}"/><g transform="translate(0 -3) scale(.34)">${symbol('scarab',prefix+'-crest',p.metal,p.accent)}</g>`;
 else if(i.motif==='feather')decoration=`<path d="M-59-4Q-55-20-45-28Q-44-12-50 1M59-4Q55-20 45-28Q44-12 50 1" fill="${p.accent}"/><g transform="translate(0 -3) scale(.32)">${symbol('feather',prefix+'-crest',p.metal,p.accent)}</g>`;
 else decoration=`<g transform="translate(0 -3) scale(.34)">${symbol(i.motif,prefix+'-crest',p.metal,p.accent)}</g>`;
 return `<g data-themed-gadget="${i.id}" transform="translate(${h.x} ${h.y}) rotate(${h.angle||0}) scale(${k})" stroke="${p.dark||'#574838'}" stroke-width="2.3" stroke-linejoin="round"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.light||'#fff0bb'}"/><stop offset=".4" stop-color="${p.metal}"/><stop offset="1" stop-color="${p.dark||'#94713a'}"/></linearGradient></defs><path d="${curve}" fill="none" stroke="${p.dark||'#574838'}" stroke-width="10" stroke-linecap="round"/><path d="${curve}" fill="none" stroke="url(#${g})" stroke-width="6.5" stroke-linecap="round"/><path d="M-69-12Q0 7 69-8" fill="none" stroke="${p.light||'#fff0bb'}" stroke-opacity=".7" stroke-width="1.3" stroke-linecap="round"/>${decoration}</g>`;
}

function thumb(i,prefix){return `<svg viewBox="0 0 160 120" aria-hidden="true"><g transform="translate(80 60) scale(1.05)">${symbol(i.motif,prefix,i.palette.metal,i.palette.accent)}</g></svg>`;}
return{register,item,eligible,palette,frameSize,headphoneFit,ornaments,neckwear,headwear,thumb};});
