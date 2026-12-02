(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LatinPlan=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000,INTERVALS=[1,3,7,14,30,60,120,180];
const AREAS=['Vokabeln','Grammatik','Formenbestimmung','Formenbildung','Übersetzung','Lückentexte','Besonderheiten'];
function dayKey(now){const d=new Date(now);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function review(old,grade,now=Date.now()){
 if(grade!=='again'&&grade!=='good')throw new Error('Ungültige Bewertung');
 const p={reps:0,lapses:0,streak:0,consecutiveGood:0,difficult:false,...old};p.reps++;p.updated=now;p.lastGrade=grade;
 if(grade==='again'){p.lapses++;p.streak=0;p.consecutiveGood=0;p.difficult=true;p.lastGoodDay=null;p.due=now+600000;p.interval=0;}
 else{p.consecutiveGood++;if(p.lastGoodDay!==dayKey(now)){p.streak++;p.lastGoodDay=dayKey(now);}p.interval=INTERVALS[Math.min(Math.max(p.streak-1,0),INTERVALS.length-1)];p.due=now+p.interval*DAY;if(p.consecutiveGood>=2)p.difficult=false;}
 return p;
}
function filterCards(cards,s){const lessons=new Set(s.lessons),areas=new Set(s.areas);return cards.filter(c=>c.book===s.book&&lessons.has(c.lesson)&&areas.has(c.area)&&(c.kind!=='vocab'||s.direction==='mixed'||c.direction===s.direction));}
function eligible(cards,progress,mode,now=Date.now()){
 return cards.filter(c=>{const p=progress[c.id];if(mode==='difficult')return !!p?.difficult;if(mode==='new')return !p;if(mode==='all')return true;return !p||p.due<=now;});
}
function shuffle(arr,rng=Math.random){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function selectCards(cards,progress,s,now=Date.now(),rng=Math.random){
 const candidates=eligible(filterCards(cards,s),progress,s.mode,now),due=candidates.filter(c=>progress[c.id]).sort((a,b)=>progress[a.id].due-progress[b.id].due),fresh=candidates.filter(c=>!progress[c.id]);
 let order;
 if(s.mode==='learn'){
  const groups=AREAS.map(area=>shuffle(fresh.filter(c=>c.area===area),rng)),mixed=[];
  while(groups.some(g=>g.length))for(const g of groups)if(g.length)mixed.push(g.shift());
  order=[...due,...mixed];
 }else order=shuffle(candidates,rng);
 const chosen=[];
 while(order.length&&chosen.length<s.limit){let i=order.findIndex(c=>c.noteId!==chosen.at(-1)?.noteId);if(i<0)i=0;chosen.push(order.splice(i,1)[0]);}
 return chosen;
}
function stats(cards,progress,now=Date.now()){let seen=0,due=0,difficult=0;for(const c of cards){const p=progress[c.id];if(p){seen++;if(p.due<=now)due++;if(p.difficult)difficult++;}}return {total:cards.length,seen,due,difficult};}
function selectReviewCards(cards,progress,{book,mode,limit},now=Date.now(),rng=Math.random){
 if(!['seen','due','difficult'].includes(mode))return [];
 const candidates=cards.filter(c=>{const p=progress[c.id];return c.book===book&&p&&(mode==='seen'||(mode==='due'?p.due<=now:p.difficult));});
 const order=mode==='due'?candidates.sort((a,b)=>progress[a.id].due-progress[b.id].due):shuffle(candidates,rng),chosen=[];
 while(order.length&&chosen.length<limit){let i=order.findIndex(c=>c.noteId!==chosen.at(-1)?.noteId);if(i<0)i=0;chosen.push(order.splice(i,1)[0]);}
 return chosen;
}
function cleanProgress(value,ids){
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Fortschrittsdaten fehlen.');
 const out={};
 for(const [id,p] of Object.entries(value)){
  if(!ids.has(id))continue;
  if(!p||typeof p!=='object'||!Number.isFinite(p.due)||!Number.isFinite(p.updated)||p.due<0||p.updated<0||p.due>1e14||p.updated>1e14)throw new Error('Ungültige Zeitangabe im Lernfortschritt.');
  const v={due:p.due,updated:p.updated};
  for(const k of ['reps','lapses','streak','consecutiveGood']){if(!Number.isInteger(p[k])||p[k]<0||p[k]>1000000)throw new Error('Ungültiger Lernstand.');v[k]=p[k];}
  v.interval=Number.isFinite(p.interval)&&p.interval>=0&&p.interval<=36500?p.interval:0;v.difficult=p.difficult===true;v.lastGrade=p.lastGrade==='again'?'again':'good';v.lastGoodDay=typeof p.lastGoodDay==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.lastGoodDay)?p.lastGoodDay:null;out[id]=v;
 }
 return out;
}
function mergeProgress(old,incoming){const merged={...old};for(const [id,p] of Object.entries(incoming))if(!merged[id]||p.updated>merged[id].updated)merged[id]=p;return merged;}
function cloze(text,index,reveal){return text.replace(/{{c(\d+)::([\s\S]*?)}}/g,(_all,n,inside)=>{const parts=inside.split('::'),answer=parts[0],hint=parts.slice(1).join('::');if(+n!==index)return answer;return reveal?`<mark class="cloze-answer">${answer}</mark>`:`<span class="gap">${hint?'['+hint+']':'…'}</span>`;});}
return {DAY,INTERVALS,AREAS,review,filterCards,eligible,selectCards,selectReviewCards,stats,cleanProgress,mergeProgress,cloze,dayKey};
});
