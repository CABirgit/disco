/* Native SVG compositing: the source bitmaps remain unchanged. */
(() => {
  'use strict';
  let serial = 0;
  const art = {
    standing: {file:'discodocus-standing-v10.webp',origin:'248 825',cut:'M 0 300 H 660 V 521 H 440 C 335 531 270 586 224 657 C 185 705 218 761 268 795 L 246 852 H 0 Z'},
    sitting: {file:'discodocus-sitting-v2.webp',origin:'314px 973px',cut:'M 0 355 H 500 V 624 H 340 C 249 638 199 723 229 797 C 251 849 291 874 327 903 L 322 1002 H 0 Z'},
    skating: {file:'discodocus-skating-v2.webp',origin:'819px 701px',cut:'M 720 260 H 1254 V 795 H 850 L 794 734 C 853 667 867 594 828 558 H 720 Z'}
  };
  const ns='http://www.w3.org/2000/svg';
  function node(name, attrs={}) { const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n; }
  function create(pose='standing', options={}) {
    const a=art[pose]||art.standing,id='discodocus-'+(++serial),button=document.createElement('button');
    button.type='button';button.className='discodocus-art';button.dataset.pose=pose;
    button.setAttribute('aria-label','Discodocus');
    const svg=node('svg',{viewBox:'0 0 1254 1254','aria-hidden':'true',focusable:'false'}),defs=node('defs'),mask=node('mask',{id:id+'-body',maskUnits:'userSpaceOnUse',x:'-100',y:'-100',width:'1454',height:'1454'});
    mask.append(node('rect',{x:'0',y:'0',width:'1254',height:'1254',fill:'white'}),node('path',{d:a.cut,fill:'black',stroke:'white','stroke-width':'10'}));
    const clip=node('clipPath',{id:id+'-tail'});clip.append(node('path',{d:a.cut}));defs.append(mask,clip);
    const url=new URL('assets/'+a.file,document.baseURI).href;
    const body=node('image',{href:url,x:'0',y:'0',width:'1254',height:'1254',mask:'url(#'+id+'-body)'});
    const tail=node('g',{'class':'discodocus-tail'}),origin=a.origin.replaceAll('px','');
    const motion=node('animateTransform',{attributeName:'transform',type:'rotate',begin:'indefinite',dur:'.9s',repeatCount:'1',fill:'remove',values:[0,3,-3,2,-2,0].map(v=>v+' '+origin).join(';')});
    tail.append(node('image',{href:url,x:'0',y:'0',width:'1254',height:'1254','clip-path':'url(#'+id+'-tail)'}),motion);svg.append(defs,body,tail);button.append(svg);
    let timer=0;
    button.addEventListener('click',()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;clearTimeout(timer);button.classList.add('dino-wag');motion.beginElement();timer=setTimeout(()=>button.classList.remove('dino-wag'),1050);});
    if(options.enter)button.classList.add('dino-arrive');
    return button;
  }
  window.DiscoDocusArt={create,poses:Object.keys(art)};
})();
