/* Free colour marking for every sentence, independent of a particular task. */
(()=>{'use strict';
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 function create(sentence,{onWord=()=>{},storageId=sentence.id||sentence.latin,extraRoles=[]}={}){
  const owner=window.DiscoCloud?.user?.id||'guest',key='disco:sentence-markings:v1:'+owner+':'+storageId,box=make('section',null,'sentence-free-marking'),tools=make('div',null,'it-syntax-tools'),latin=make('p',null,'it-mark-latin'),list=make('div',null,'sentence-mark-list'),help=make('p',null,'field-help'),buttons=[],roles=['HS','GS','sK',...extraRoles.filter(r=>!['HS','GS','sK'].includes(r))];let active='HS',marks={};
  try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object')for(const[role,values]of Object.entries(saved))if(roles.includes(role)&&Array.isArray(values))marks[role]=new Set(values.filter(Number.isInteger));}catch{}
  const tokens=Array.from(sentence.latin.matchAll(/[\p{L}\p{M}]+/gu),m=>({text:m[0],start:m.index,end:m.index+m[0].length}));
  function save(){try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(marks).map(([role,set])=>[role,[...set]]))));}catch{}}
  function paint(){for(const b of tools.children)b.setAttribute('aria-pressed',String(b.dataset.role===active));const def=window.DiscoSyntax.definition(active);help.textContent=def?.meaning||'';
   for(const[index,b]of buttons.entries()){const selected=roles.filter(role=>marks[role]?.has(index)),shades=[...new Set(selected.map(role=>window.DiscoSyntax.colours(role).ink))];b.style.background=selected.length?window.DiscoSyntax.colours(selected[0]).soft:'';b.style.boxShadow=shades.map((c,i)=>`inset 0 -${(i+1)*3}px ${c}`).join(',');b.setAttribute('aria-pressed',String(marks[active]?.has(index)||false));b.setAttribute('aria-label',tokens[index].text+' · '+active+' markieren'+(selected.length?' · markiert: '+selected.join(', '):''));}
   list.replaceChildren();for(const role of roles){if(!marks[role]?.size)continue;const p=make('p',role+': '+[...marks[role]].sort((a,b)=>a-b).map(i=>tokens[i]?.text||'').join(' '),'field-help');p.style.borderLeft='4px solid '+window.DiscoSyntax.colours(role).ink;p.style.paddingLeft='10px';list.append(p);}
  }
  for(const role of roles){const b=make('button',role,'it-unit-tool'),c=window.DiscoSyntax.colours(role);b.type='button';b.dataset.role=role;b.style.setProperty('--unit-soft',c.soft);b.style.setProperty('--unit-ink',c.ink);b.onclick=()=>{active=role;paint();};tools.append(b);}
  let cursor=0;for(const[index,token]of tokens.entries()){latin.append(document.createTextNode(sentence.latin.slice(cursor,token.start)));const b=make('button',token.text,'it-mark-token');b.type='button';b.dataset.tokenIndex=index;b.onclick=()=>{if((window.DiscoCloud?.user?.id||'guest')!==owner)return;marks[active]??=new Set();marks[active].has(index)?marks[active].delete(index):marks[active].add(index);paint();save();onWord(index);};buttons.push(b);latin.append(b);cursor=token.end;}latin.append(document.createTextNode(sentence.latin.slice(cursor)));
  const clear=make('button','Markierungen dieses Satzes löschen','text-button');clear.type='button';clear.onclick=()=>{marks={};paint();save();};box.append(make('p','Wähle eine Farbe und tippe auf die Wörter. Mehrere Farben pro Wort sind möglich. Deine Markierungen werden für diesen Satz auf diesem Gerät gespeichert.','field-help'),tools,help,latin,list,clear);paint();return box;
 }
 window.DiscoSentenceMarking={create};
})();
