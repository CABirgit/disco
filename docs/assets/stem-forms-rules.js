(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DiscoStemFormsRules=api;})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 // Quantity marks are optional; letters, word order and auxiliary verbs are not.
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0304\u0306]/g,'').normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
 function alternatives(raw){
  const source=String(raw||'').trim();
  if(!source)return [];
  const shared=source.match(/^([^ ]+\s*\/\s*[^ ]+)\s+(sum|est)$/i);
  const values=shared?shared[1].split('/').map(value=>value.trim()+' '+shared[2]):source.split('/').map(value=>value.trim());
  return [...new Set(values.flatMap(value=>/us\s+sum$/i.test(value)?[value,value.replace(/us(\s+sum)$/i,'a$1')]:[value]))];
 }
 function check(value,expected){
  const accepted=new Set(alternatives(expected).map(normalize)),given=String(value??'').split('/').map(normalize);
  return given.length>0&&given.every(part=>part&&accepted.has(part));
 }
 const label=(key,impersonal=false)=>key==='present'?(impersonal?'3. Person Singular Präsens':'1. Person Singular Präsens'):key==='perfect'?(impersonal?'3. Person Singular Perfekt':'1. Person Singular Perfekt'):'PPP / Supinform (Neutrum)';
 function explanation(key,entry){
  if(key==='present')return entry.impersonal?'Dieses Verb wird unpersönlich gebraucht. Deshalb steht hier die 3. Person Singular.':'Die Präsensform zeigt, wie das Verb in der 1. Person Singular beginnt.';
  if(key==='perfect'){
   if(/\bsum\b/.test(entry.forms.perfect))return 'Zu dieser Perfektform gehört „sum“. Die Endung -us oder -a richtet sich nach der sprechenden Person.';
   if(!entry.forms.present)return 'Diese überlieferte Perfektform wird mit Präsensbedeutung verwendet. Eine eigene Präsensform wird hier nicht abgefragt.';
   return entry.impersonal?'Auch im Perfekt steht das unpersönliche Verb in der 3. Person Singular.':'Die Perfektform in der 1. Person Singular liefert den Perfektstamm. Manche Verben haben mehrere richtige Formen.';
  }
  return 'Gesucht ist die überlieferte Form auf -um, nicht die maskuline Form auf -us. Bei Deponentien ist die Form passiv gebildet, die Bedeutung aber aktiv.';
 }
 function parseLessons(value,max){
  if(!String(value).trim()||/^(alle|all)$/i.test(String(value).trim()))return Array.from({length:max},(_,i)=>i+1);
  const lessons=new Set();
  for(const token of String(value).split(',')){
   const match=token.trim().match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/);
   if(!match)throw Error('Bitte gib Lektionen wie 1–4 oder 1,3,5 ein.');
   const from=+match[1],to=match[2]?+match[2]:from;
   if(from<1||to>max||to<from)throw Error('Bitte wähle Lektionen zwischen 1 und '+max+'.');
   for(let lesson=from;lesson<=to;lesson++)lessons.add(lesson);
  }
  return [...lessons].sort((a,b)=>a-b);
 }
 function shuffle(entries,random=Math.random){const result=entries.slice();for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
 return {normalize,alternatives,check,label,explanation,parseLessons,shuffle};
});
