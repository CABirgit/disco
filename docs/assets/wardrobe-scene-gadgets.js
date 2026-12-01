/* Native SVG-Erweiterungen der privaten Garderobe; keine Käufe oder Veröffentlichung. */
(()=>{'use strict';
const S=1254,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const star=(x,y,r,inner=.46,n=5)=>Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,t=i%2?r*inner:r;return `${i?'L':'M'}${x+Math.cos(a)*t} ${y+Math.sin(a)*t}`}).join(' ')+'Z';
function background(item,images,prefix){
 if(!item)return '';
 if(item.asset)return `<image data-background="${esc(item.id)}" href="${images[item.asset]||''}" width="${S}" height="${S}" preserveAspectRatio="xMidYMid slice"/>`;
 const id=prefix+'-bg',type=item.design;let out='';
 if(type==='neon-grid'){
  out=`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#0c183c"/><stop offset=".62" stop-color="#39276a"/><stop offset="1" stop-color="#123f58"/></linearGradient></defs><rect width="1254" height="1254" fill="url(#${id})"/><circle cx="627" cy="450" r="190" fill="#d786d0" opacity=".48"/>`;
  for(let y=720;y<1254;y+=52)out+=`<path d="M0 ${y}H1254" stroke="#70d0d0" opacity="${.2+(y-720)/1400}" stroke-width="3"/>`;
  for(let x=-1600;x<3000;x+=210)out+=`<path d="M627 630L${x} 1254" stroke="#83d9df" opacity=".38" stroke-width="3"/>`;
  out+='<path d="M40 625V85H1214V625" fill="none" stroke="#a99cf4" stroke-width="9" opacity=".5"/>';
 }else if(type==='constellations'){
  out=`<defs><radialGradient id="${id}"><stop stop-color="#29466f"/><stop offset="1" stop-color="#0d1832"/></radialGradient></defs><rect width="1254" height="1254" fill="url(#${id})"/>`;
  for(let i=0;i<82;i++){const x=(i*173+53)%1254,y=(i*293+91)%1254;out+=`<circle cx="${x}" cy="${y}" r="${i%7===0?3.8:1.9}" fill="#e2f4ff" opacity="${.3+(i%5)*.13}"/>`;}
  for(const pts of['85,160 192,110 282,240 175,330 85,160','1000,90 1110,180 1025,320 1170,390','100,930 210,1020 140,1155','940,1020 1055,1090 1170,1000'])out+=`<polyline points="${pts}" fill="none" stroke="#b2cae4" stroke-width="3" opacity=".5"/>`;
 }else if(type==='roman-mosaic'){
  out='<rect width="1254" height="1254" fill="#dcefe9"/>';
  for(let row=0;row<23;row++)for(let col=0;col<23;col++){const x=col*57-25,y=row*57-25,c=['#bfd9d3','#bdd4dc','#d6e5d6','#e9d8b2'][(row*7+col*3)%4];out+=`<rect x="${x}" y="${y}" width="52" height="52" rx="4" fill="${c}"/>`;}
  out+='<rect x="100" y="100" width="1054" height="1054" rx="120" fill="#f3f5e8" opacity=".85"/><path d="M35 175V35H175M1079 35H1219V175M35 1079V1219H175M1079 1219H1219V1079" fill="none" stroke="#486d79" stroke-width="24"/>';
 }else if(type==='ocean-waves'){
  out='<rect width="1254" height="1254" fill="#b5e1e9"/>';
  for(let i=0;i<7;i++){const y=180+i*160;out+=`<path d="M-100 ${y}Q220 ${y-130} 530 ${y}T1350 ${y}V1350H-100Z" fill="${['#9cd4df','#86c9d7','#72becf','#5bafc5','#4598b1','#347d9d','#286680'][i]}"/>`;}
  out+='<path d="M-100 685Q220 555 530 685T1350 685M-100 1005Q220 875 530 1005T1350 1005" fill="none" stroke="#e1fcf8" stroke-width="5" opacity=".7"/>';
 }else if(type==='prism'){
  out='<rect width="1254" height="1254" fill="#d4dbf0"/>';
  const c=['#b8e4de','#b4ccef','#dac6eb','#f0d7dc','#d7ecd8','#b8d5e0'];for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6;out+=`<path d="M627 627L${627+1100*Math.cos(a)} ${627+1100*Math.sin(a)}L${627+1100*Math.cos(b)} ${627+1100*Math.sin(b)}Z" fill="${c[i%c.length]}" opacity=".8"/>`;}
  out+='<circle cx="627" cy="627" r="460" fill="#fff" opacity=".28"/>';
 }else if(type==='gold-curtain'){
  out=`<defs><linearGradient id="${id}" x2="1" y2="0"><stop stop-color="#665226"/><stop offset=".22" stop-color="#d2b666"/><stop offset=".47" stop-color="#f3df9e"/><stop offset=".65" stop-color="#b79549"/><stop offset="1" stop-color="#665226"/></linearGradient></defs><rect width="1254" height="1254" fill="url(#${id})"/>`;
  for(let x=10;x<1254;x+=80)out+=`<path d="M${x} 0Q${x+18} 620 ${x+6} 1254" stroke="#6b542c" stroke-width="12" opacity=".18"/><path d="M${x+29} 0Q${x+40} 620 ${x+35} 1254" stroke="#fff0c1" stroke-width="6" opacity=".18"/>`;
  out+='<path d="M0 1020Q627 840 1254 1020V1254H0Z" fill="#312f43" opacity=".8"/>';
 }else if(type==='rainbow-arcs'){
  out='<rect width="1254" height="1254" fill="#eef7f1"/>';['#d98791','#e5b17b','#e6ce81','#92bd9e','#83bac9','#91a3cf','#b39cc8'].forEach((c,i)=>{out+=`<circle cx="160" cy="1180" r="${1330-i*77}" fill="none" stroke="${c}" stroke-width="63" opacity=".7"/>`;});
  out+='<ellipse cx="680" cy="1005" rx="470" ry="130" fill="#f6fcf5" opacity=".75"/>';
 }else if(type==='holo-facets'){
  out='<rect width="1254" height="1254" fill="#dce6f1"/>';const colors=['#b8e7e2','#c9c4ed','#e9c9e6','#e5e9be','#bedce9','#d8caec'];
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){const x=col*280-40,y=row*280-40;out+=`<path d="M${x} ${y}h280l-140 280Z" fill="${colors[(row+col)%6]}"/><path d="M${x} ${y}l140 280h-280Z" fill="${colors[(row*2+col+2)%6]}" opacity=".7"/>`;}
  out+='<circle cx="627" cy="640" r="520" fill="#fff" opacity=".2"/>';
 }
 return `<g data-background="${esc(item.id)}">${out}</g>`;
}
function balloonShape(type,x,y,r,colour,prefix){
 const id=prefix+'-fill',hi=prefix+'-hi',line='#414458';let d='',decor='',bottom=y+r*1.22;
 if(type==='star'){d=star(x,y,r,.49);bottom=y+r*.81;}
 else if(type==='heart'){d=`M${x} ${y+r}C${x-r*1.5} ${y+r*.06} ${x-r*1.13} ${y-r*1.1} ${x-r*.55} ${y-r*.9}Q${x-r*.2} ${y-r*.95} ${x} ${y-r*.45}Q${x+r*.2} ${y-r*.95} ${x+r*.55} ${y-r*.9}C${x+r*1.13} ${y-r*1.1} ${x+r*1.5} ${y+r*.06} ${x} ${y+r}Z`;bottom=y+r;}
 else if(type==='moon'){d=`M${x+r*.3} ${y-r}A${r} ${r} 0 1 0 ${x+r*.45} ${y+r*.93}C${x-r*.8} ${y+r*.6} ${x-r*.8} ${y-r*.6} ${x+r*.3} ${y-r}Z`;bottom=y+r*.96;}
 else{d=`M${x} ${y-r*1.13}C${x-r*1.5} ${y-r*1.13} ${x-r*1.35} ${y+r*.72} ${x} ${y+r*1.22}C${x+r*1.35} ${y+r*.72} ${x+r*1.5} ${y-r*1.13} ${x} ${y-r*1.13}Z`;}
 if(type==='disco'||type==='planet'||type==='globe'){d=`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`;bottom=y+r;}
 const clip=prefix+'-clip';let defs=`<defs><radialGradient id="${id}" cx=".3" cy=".23" r=".95"><stop stop-color="#fff7de"/><stop offset=".25" stop-color="${colour}"/><stop offset=".75" stop-color="${colour}"/><stop offset="1" stop-color="#354b6d"/></radialGradient><clipPath id="${clip}"><path d="${d}"/></clipPath></defs>`;
 if(type==='disco'){
  decor=`<g clip-path="url(#${clip})">`;for(let row=-4;row<5;row++)for(let col=-4;col<5;col++)decor+=`<rect x="${x+col*r*.25}" y="${y+row*r*.25}" width="${r*.25}" height="${r*.25}" fill="${['#d0e7eb','#aab5d0','#f0dff2','#829db4','#e7f2ef'][(row*3+col+21)%5]}" stroke="#596e89" stroke-width="1.7"/>`;
  decor+=`<ellipse cx="${x}" cy="${y}" rx="${r*.48}" ry="${r}" fill="none" stroke="#5d718d" stroke-width="2"/></g><path d="${star(x-r*.35,y-r*.38,r*.22,.25,4)}" fill="#fff"/>`;
 }else if(type==='planet')decor=`<ellipse cx="${x}" cy="${y+12}" rx="${r*1.36}" ry="${r*.31}" fill="none" stroke="#706c9a" stroke-width="19" transform="rotate(-20 ${x} ${y})"/><ellipse cx="${x}" cy="${y+9}" rx="${r*1.36}" ry="${r*.31}" fill="none" stroke="#f2d89b" stroke-width="10" transform="rotate(-20 ${x} ${y})"/>`;
 else if(type==='globe')decor=`<g clip-path="url(#${clip})" fill="#99c5a0" stroke="#568d7b" stroke-width="2"><path d="M${x-r*.8} ${y-r*.6}l${r*.65} ${-r*.1}l${r*.3} ${r*.32}l${-r*.25} ${r*.25}l${r*.3} ${r*.35}l${-r*.2} ${r*.6}l${-r*.35} ${-r*.24}l${-r*.15} ${-r*.7}l${-r*.3} ${-r*.2}Z"/><path d="M${x+r*.2} ${y-r*.7}l${r*.7} ${r*.2}l${-r*.1} ${r*.5}l${-r*.4} ${r*.4}l${-r*.2} ${-r*.6}Z"/></g>`;
 const gloss=type==='disco'?'':`<path d="M${x-r*.48} ${y-r*.6}Q${x-r*.78} ${y-r*.22} ${x-r*.58} ${y+r*.02}" fill="none" stroke="#fff" stroke-width="${r*.13}" opacity=".65" stroke-linecap="round" clip-path="url(#${clip})"/>`;
 return {bottom,markup:defs+`<path d="${d}" fill="url(#${id})" stroke="${line}" stroke-width="5" stroke-linejoin="round"/>`+decor+gloss+`<path d="M${x} ${bottom}l-9 16h18Z" fill="${colour}" stroke="${line}" stroke-width="3"/>`};
}
function balloon(item,prefix,options={}){if(!item)return '';let forms=[];const main={x:1060,y:370,r:112,type:item.design,colour:item.colour};
 if(item.design==='rainbow-bunch')forms=[{x:984,y:320,r:83,type:'round',colour:'#78cac2'},{x:1130,y:365,r:83,type:'round',colour:'#c49ad9'},{x:1060,y:220,r:83,type:'round',colour:'#efba75'}];
 else if(item.design==='star-bunch')forms=[{x:1000,y:330,r:89,type:'star',colour:'#b9caed'},{x:1140,y:350,r:83,type:'star',colour:'#d9b866'},{x:1070,y:205,r:88,type:'star',colour:'#c9b3e4'}];
 else forms=[main];
 const left=options.placement?.side==='left',anchorX=options.companion?(left?34:1220):1110,weightScale=options.companion?.8:1;let strings='',body='';
 forms.forEach((f,i)=>{const b=balloonShape(f.type,f.x,f.y,f.r,f.colour,prefix+'-'+i),placement=options.placement,fx=placement?f.x*placement.scale+placement.tx:f.x,fy=placement?(b.bottom+16)*placement.scale+placement.ty:b.bottom+16,dy=1150-fy,dx=anchorX-fx;
  const route=`M${fx} ${fy}C${fx+dx*.38} ${fy+dy*.3} ${anchorX} ${fy+dy*.72} ${anchorX} 1150`;
  strings+=`<path data-balloon-string="true" d="${route}" fill="none" stroke="#fbf2cc" stroke-width="5"/><path d="${route}" fill="none" stroke="#64718a" stroke-width="2"/>`;body+=b.markup;
 });
 const weight=`<g data-balloon-weight="true" transform="translate(${anchorX} 1150) scale(${weightScale})"><ellipse cy="25" rx="40" ry="10" fill="#24334d" opacity=".14"/><path d="M-15-13h30l20 30q-35 22-70 0Z" fill="#c4b8dc" stroke="#52566e" stroke-width="4"/><path d="M-13-5h26" stroke="#f9e3a9" stroke-width="7" stroke-linecap="round"/></g>`;
 return `<g data-balloon="${esc(item.id)}">${strings}${weight}${options.placement?`<g transform="translate(${options.placement.tx} ${options.placement.ty}) scale(${options.placement.scale})">${body}</g>`:body}</g>`;
}
window.DiscoSceneGadgets={background,balloon};
})();
