(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./figures.js'),require('./wardrobe-rules.js'),require('./wardrobe-catalog.js'));else root.DiscoClub=factory(root.DiscoFigures,root.DiscoWardrobeRules,root.DiscoWardrobeCatalog);})(typeof globalThis!=='undefined'?globalThis:this,function(FIGURES,Rules,Wardrobe){
'use strict';
const COSMETICS_RELEASED=true;
const RELEASED_FIGURES=new Set(FIGURES.map(f=>f.id));
const availableFigures=()=>FIGURES.filter(f=>RELEASED_FIGURES.has(f.id));
const TONES=['#f5d4bb','#e9b68d','#ce956b','#aa714d','#805036','#51372a'];
const HAIR_COLORS=['#312a32','#684733','#a96a35','#d9bb73','#a9a6af'];
const HAIRS=['crop','waves','bun','curls','short','none'];
const CATALOG=[
{id:'outfit-basic',type:'outfit',name:'Original-Look',cost:0,color:'#526c91'},
{id:'outfit-teal',type:'outfit',name:'Smaragd-Look',cost:120,color:'#228c84'},
{id:'outfit-vinyl',type:'outfit',name:'Violett-Look',cost:220,color:'#8a65af'},
{id:'outfit-silver',type:'outfit',name:'Silber-Look',cost:360,color:'#bec8d7'},
{id:'outfit-neon',type:'outfit',name:'Neon-Nacht',cost:520,color:'#c35f9a'},
{id:'accessory-none',type:'accessory',name:'Ohne Extra',cost:0},
{id:'glasses-round',type:'accessory',name:'Runde Brille',cost:90},
{id:'headphones',type:'accessory',name:'Kopfhörer',cost:240},
{id:'glasses-star',type:'accessory',name:'Sternenbrille',cost:350},
{id:'eyes-original',type:'eyes',name:'Originalaugen',cost:0,color:'#ba873d'},
{id:'eyes-blue',type:'eyes',name:'Saphirblaue Augen',cost:15,color:'#6688aa'},
{id:'eyes-green',type:'eyes',name:'Jadegrüne Augen',cost:15,color:'#58886a'},
{id:'eyes-brown',type:'eyes',name:'Haselnussaugen',cost:15,color:'#7a563b'},
{id:'eyes-violet',type:'eyes',name:'Violette Augen',cost:180,color:'#9376ae'},
{id:'eyes-ice',type:'eyes',name:'Eishelle Augen',cost:240,color:'#a3c3c5'},
{id:'bg-studio',type:'background',name:'Studio',cost:0,color:'#dcebe9'},
{id:'bg-midnight',type:'background',name:'Mitternacht',cost:180,color:'#293851'},
{id:'bg-sunset',type:'background',name:'Sonnenuntergang',cost:260,color:'#eec7bd'},
{id:'bg-prism',type:'background',name:'Prisma',cost:460,color:'#d8d0ee'}];
CATALOG.push(...Wardrobe);
const eligible=(item,figure)=>!!item&&(!item.eligibleFigures||item.eligibleFigures.includes(figure));
const LEGACY_COSTS={"outfit-basic":0,"outfit-teal":35,"outfit-vinyl":60,"outfit-silver":100,"outfit-neon":150,"accessory-none":0,"glasses-round":25,"headphones":60,"glasses-star":80,"eyes-original":0,"eyes-blue":15,"eyes-green":15,"eyes-brown":15,"eyes-violet":30,"eyes-ice":40,"bg-studio":0,"bg-midnight":65,"bg-sunset":90,"bg-prism":160};
const scopeFor=Rules?.scopeFor||(slot=>['balloon','companion','background'].includes(slot)?'account':'avatar');for(const item of CATALOG)item.unlockScope=scopeFor(item.type);
const CREW=[{id:'lupa',name:'Lupa',threshold:10,label:'Goldfigur der Wölfin'},{id:'pegasus',name:'Pegasus',threshold:30,label:'Goldfigur des Pegasus'},{id:'minerva',name:'Minerva',threshold:75,label:'Goldfigur der Minerva'},{id:'mercury',name:'Mercurius',threshold:150,label:'Goldfigur des Götterboten'},{id:'medusa',name:'Medusa',threshold:300,label:'Goldfigur der Medusa'},{id:'phoenix',name:'Phönix',threshold:600,label:'Goldfigur des Phönix'}];
const defaultAvatar=()=>({figure:'wolf',tone:2,hair:'waves',hairColor:0,outfit:'outfit-basic',accessory:'accessory-none',background:'bg-studio',eyes:'eyes-original',headwear:'headwear-none',glasses:'glasses-none',headphones:'headphones-none',neckwear:'neckwear-none',balloon:'balloon-none',companion:'companion-none',hairDye:'hair-original','golden-hooves':'golden-hooves-none','golden-wingtips':'golden-wingtips-none'});
const empty=()=>({ledger:{},purchases:[],purchaseCosts:{},purchaseRecords:{},figureLooks:{},avatar:defaultAvatar(),quizAwards:{},battleCosts:{},updated:0});
function purchaseKey(item,figure){return scopeFor(item.type)==='account'?'account:'+item.id:'avatar:'+figure+':'+item.id;}
function purchaseIdentity(key){if(typeof key!=='string')return null;const p=key.split(':'),id=p[p.length-1],item=CATALOG.find(i=>i.id===id);if(!item||item.cost===0)return null;if(p.length===2&&p[0]==='account'&&scopeFor(item.type)==='account')return {id,figure:null};if(p.length===3&&p[0]==='avatar'&&scopeFor(item.type)==='avatar'&&FIGURES.some(f=>f.id===p[1])&&eligible(item,p[1]))return {id,figure:p[1]};return null;}
function purchaseRecords(w){const records={};if(w.purchaseRecords&&typeof w.purchaseRecords==='object'&&!Array.isArray(w.purchaseRecords))for(const[key,cost]of Object.entries(w.purchaseRecords)){if(purchaseIdentity(key)&&Number.isInteger(cost)&&cost>=0&&cost<=1000000)records[key]=cost;}if(!Object.keys(records).length)for(const id of w.purchases||[]){const item=CATALOG.find(i=>i.id===id&&i.cost>0);if(!item)continue;const key=purchaseKey(item,w.avatar?.figure||'wolf');records[key]=Number.isInteger(w.purchaseCosts?.[id])?w.purchaseCosts[id]:(LEGACY_COSTS[id]??item.cost);}return records;}
function balances(w){let earned=0;for(const bits of Object.values(w.ledger||{}))earned+=(bits&1?1:0)+(bits&2?1:0);for(const a of Object.values(w.quizAwards||{}))earned+=a.points+(a.answerBeats||0);const spent=Object.values(purchaseRecords(w)).reduce((s,cost)=>s+cost,0)+Object.values(w.battleCosts||{}).filter(n=>n===25).reduce((s,n)=>s+n,0);return {earned,spent,balance:Math.max(0,earned-spent),level:Math.floor(earned/50)+1,next:50-earned%50};}

function award(w,card,grade,previous,now=Date.now()){
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),key=card.rewardKey+':'+day;
 const old=w.ledger[key]||0;let bits=old|1;
 if(grade==='good'&&previous?.lastGoodDay&&previous.lastGoodDay<day)bits|=2;
 const delta=(bits&1?1:0)+(bits&2?1:0)-(old&1?1:0)-(old&2?1:0);
 return {wallet:{...w,ledger:{...w.ledger,[key]:bits},updated:now},delta};
}
function owned(w,id,figure=w.avatar?.figure||'wolf'){const item=CATALOG.find(i=>i.id===id);const records=purchaseRecords(w),alias={'glasses-honey':'glasses-round','headphones-teal':'headphones'}[id],legacy=alias&&CATALOG.find(i=>i.id===alias);return !!item&&eligible(item,figure)&&(item.cost===0||Object.hasOwn(records,purchaseKey(item,figure))||!!legacy&&Object.hasOwn(records,purchaseKey(legacy,figure)));}
const BODY_SLOTS=['outfit','accessory','eyes','headwear','glasses','headphones','neckwear','hairDye','golden-hooves','golden-wingtips'];
const BODY_KEYS=['tone','hair','hairColor',...BODY_SLOTS];
function bodyLook(w,a,figure){const d=defaultAvatar(),result={};for(const k of BODY_KEYS)result[k]=d[k];if(Number.isInteger(a?.tone)&&a.tone>=0&&a.tone<TONES.length)result.tone=a.tone;if(HAIRS.includes(a?.hair))result.hair=a.hair;if(Number.isInteger(a?.hairColor)&&a.hairColor>=0&&a.hairColor<HAIR_COLORS.length)result.hairColor=a.hairColor;for(const type of BODY_SLOTS)if(CATALOG.some(i=>i.id===a?.[type]&&i.type===type&&eligible(i,figure))&&owned(w,a[type],figure))result[type]=a[type];return result;}
function withAvatar(w,a={},looks={},now=Date.now()){const records=purchaseRecords(w),next={...w,purchaseRecords:records,figureLooks:{...(w.figureLooks||{})}};const oldFigure=w.avatar?.figure||'wolf';next.figureLooks[oldFigure]=bodyLook(next,w.avatar,oldFigure);for(const [figure,look]of Object.entries(looks||{}))if(FIGURES.some(f=>f.id===figure))next.figureLooks[figure]=bodyLook(next,look,figure);const figure=FIGURES.some(f=>f.id===a.figure)?a.figure:oldFigure,body=bodyLook(next,next.figureLooks[figure]||{},figure);for(const key of BODY_KEYS)if(a[key]!==undefined){const cleaned=bodyLook(next,{...body,[key]:a[key]},figure);if(!BODY_SLOTS.includes(key)||owned(next,a[key],figure))body[key]=cleaned[key];}const shared={};for(const slot of ['background','balloon','companion'])shared[slot]=CATALOG.some(i=>i.id===a[slot]&&i.type===slot)&&owned(next,a[slot],figure)?a[slot]:(w.avatar?.[slot]||defaultAvatar()[slot]);next.avatar={...defaultAvatar(),...body,figure,...shared};next.figureLooks[figure]={...body};next.updated=now;return next;}
function selectFigure(w,figure,now=Date.now()){return withAvatar(w,{figure},{},now);}
function purchase(w,id,now=Date.now(),figure=w.avatar?.figure||'wolf'){
 const item=CATALOG.find(i=>i.id===id);if(!item)throw new Error('Dieses Extra gibt es nicht.');if(!FIGURES.some(f=>f.id===figure))throw new Error('Diese Figur gibt es nicht.');if(!eligible(item,figure))throw new Error('Dieses Extra passt zu einer anderen Figur.');const already=owned(w,id,figure);
 if(item.cost>0&&!COSMETICS_RELEASED&&!already)throw new Error('Dieses Extra ist noch nicht freigegeben.');if(!already&&balances(w).balance<item.cost)throw new Error('Dafür fehlen noch Beats.');
 const records=purchaseRecords(w),purchaseCosts={...(w.purchaseCosts||{})};if(!already){records[purchaseKey(item,figure)]=item.cost;purchaseCosts[id]=item.cost;}let next={...w,purchaseRecords:records,purchaseCosts,purchases:[...new Set([...(w.purchases||[]),...(item.cost>0?[id]:[])])],updated:now};if(scopeFor(item.type)==='account'||figure===w.avatar.figure)next=withAvatar(next,{...next.avatar,[item.type]:id,...((item.type==='glasses'&&next.avatar.accessory?.startsWith('glasses-')||item.type==='headphones'&&next.avatar.accessory==='headphones')?{accessory:'accessory-none'}:{})},{},now);return next;
}

function clean(raw,rewardKeys){
 if(raw==null)return empty();if(typeof raw!=='object'||Array.isArray(raw))throw new Error('Ungültige Club-Daten.');
 const w=empty();
 if(raw.ledger&&typeof raw.ledger==='object'&&!Array.isArray(raw.ledger))for(const [key,bits] of Object.entries(raw.ledger)){
  if(!/^[0-9a-f]{16}:\d{4}-\d\d-\d\d$/.test(key)||!rewardKeys.has(key.slice(0,16)))continue;
  const date=key.slice(17);if(Number.isNaN(Date.parse(date))||![1,2,3].includes(bits))throw new Error('Ungültige Beats-Sicherung.');w.ledger[key]=bits;
 }
 w.purchases=[...new Set((Array.isArray(raw.purchases)?raw.purchases:[]).filter(id=>CATALOG.some(i=>i.id===id&&i.cost>0)))];
 for(const id of w.purchases)if(Number.isInteger(raw.purchaseCosts?.[id])&&raw.purchaseCosts[id]>=0)w.purchaseCosts[id]=raw.purchaseCosts[id];
 w.avatar.figure=FIGURES.some(f=>f.id===raw.avatar?.figure)?raw.avatar.figure:'wolf';w.purchaseRecords=purchaseRecords({...raw,purchases:w.purchases,purchaseCosts:w.purchaseCosts,avatar:w.avatar});Object.assign(w,withAvatar(w,raw.avatar||{},raw.figureLooks||{},Number.isFinite(raw.updated)?raw.updated:0));
 if(raw.quizAwards&&typeof raw.quizAwards==='object')for(const [id,a] of Object.entries(raw.quizAwards))if(/^[A-Z2-9]{6}:[a-f0-9-]{36}$/.test(id)&&a&&[5,25].includes(a.points)&&Number.isFinite(a.at))w.quizAwards[id]={points:a.points,answerBeats:Number.isInteger(a.answerBeats)&&a.answerBeats>=0&&a.answerBeats<=30?a.answerBeats:0,at:a.at};
 if(raw.battleCosts&&typeof raw.battleCosts==='object'&&!Array.isArray(raw.battleCosts))for(const[id,cost]of Object.entries(raw.battleCosts))if(/^[a-f0-9-]{36}$/.test(id)&&cost===25)w.battleCosts[id]=25;
 w.updated=Number.isFinite(raw.updated)&&raw.updated>=0?raw.updated:0;return w;
}
function merge(a,b){const ledger={...a.ledger};for(const [key,bits]of Object.entries(b.ledger))ledger[key]=(ledger[key]||0)|bits;const records={...purchaseRecords(b),...purchaseRecords(a)},purchaseCosts={...(b.purchaseCosts||{}),...(a.purchaseCosts||{})};for(const id of a.purchases||[])if(!Number.isInteger(a.purchaseCosts?.[id]))purchaseCosts[id]=LEGACY_COSTS[id]??CATALOG.find(i=>i.id===id)?.cost??0;const latest=b.updated>a.updated?b:a,earlier=latest===b?a:b,result={...a,ledger,battleCosts:{...(a.battleCosts||{}),...(b.battleCosts||{})},purchaseRecords:records,purchaseCosts,quizAwards:{...(a.quizAwards||{}),...(b.quizAwards||{})},purchases:[...new Set([...(a.purchases||[]),...(b.purchases||[])])],figureLooks:{...(earlier.figureLooks||{}),...(latest.figureLooks||{})}};return withAvatar(result,latest.avatar,result.figureLooks,Math.max(a.updated,b.updated));}

function everSeen(w,progress,cards){const keys=new Set(Object.keys(w.ledger).map(k=>k.slice(0,16)));for(const c of cards)if(progress[c.id])keys.add(c.rewardKey);return keys.size;}
function unlocked(w,progress,cards){const n=everSeen(w,progress,cards);return CREW.filter(c=>n>=c.threshold);}
function humanSvg(a,options={}){
 a={...defaultAvatar(),...a};const skin=TONES[a.tone]||TONES[2],hair=HAIR_COLORS[a.hairColor]||HAIR_COLORS[0],outfit=CATALOG.find(i=>i.id===a.outfit&&i.type==='outfit')||CATALOG[0],bg=CATALOG.find(i=>i.id===a.background&&i.type==='background')||CATALOG.find(i=>i.id==='bg-studio');
 let backdrop=`<rect x="5" y="5" width="190" height="190" rx="36" fill="${bg.color}"/>`;
 if(bg.id==='bg-midnight')backdrop+='<circle cx="39" cy="36" r="3" fill="#e4d6f5"/><circle cx="157" cy="55" r="2" fill="#e4d6f5"/><path d="m159 26 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1z" fill="#c9b4df"/>';
 if(bg.id==='bg-sunset')backdrop+='<circle cx="148" cy="65" r="36" fill="#ed9d83"/><path d="M5 136Q60 107 101 134T195 122V159H5" fill="#c697ad"/>';
 if(bg.id==='bg-prism')backdrop+='<path d="M5 111 73 5h53l69 112v32L95 52 5 156z" fill="#8cabc4" opacity=".65"/><path d="m5 149 92-49 98 49v30L95 132 5 180z" fill="#b1c9be"/>';
 let hairBack='';if(a.hair==='waves')hairBack=`<path d="M62 89Q55 42 94 40q52-6 46 61l-12 20H73z" fill="${hair}"/>`;if(a.hair==='bun')hairBack=`<circle cx="108" cy="40" r="22" fill="${hair}"/>`;
 let hairFront='';
 if(a.hair==='crop')hairFront=`<path d="M64 79q-7-34 34-35 42-4 39 37l-13-19q-18 16-44 3L65 84z" fill="${hair}"/>`;
 if(a.hair==='waves')hairFront=`<path d="M63 83q-5-41 38-41 43 0 38 45l-12-22q-17 14-45-1L67 86z" fill="${hair}"/>`;
 if(a.hair==='bun')hairFront=`<path d="M64 76q-3-32 35-32 41-2 38 36l-10-17q-29 9-48-2L65 83z" fill="${hair}"/>`;
 if(a.hair==='short')hairFront=`<path d="M64 79q-3-35 38-35 33 0 35 32l-8-13-12 6-12-6-14 5-12-6z" fill="${hair}"/>`;
 if(a.hair==='curls')hairFront=[[-23,0],[-8,-8],[9,-8],[25,1]].map(([x,y])=>`<circle cx="${100+x}" cy="${56+y}" r="17" fill="${hair}"/>`).join('');
 let extras='';
 if(a.accessory==='glasses-round')extras='<g fill="none" stroke="#3b3549" stroke-width="3"><circle cx="84" cy="86" r="11"/><circle cx="116" cy="86" r="11"/><path d="M95 84q5-3 10 0M65 82l8 2m54 0 8-2"/></g>';
 if(a.accessory==='glasses-star')extras='<g fill="#a587c8" stroke="#584176" stroke-width="2"><path d="m83 72 5 8 10 1-7 7 2 10-10-5-9 5 2-10-7-7 10-1z"/><path d="m117 72 5 8 10 1-7 7 2 10-10-5-9 5 2-10-7-7 10-1z"/></g><path d="M96 85h8" stroke="#584176" stroke-width="3"/>';
 if(a.accessory==='headphones')extras='<path d="M61 86V72q0-39 39-39t39 39v14" fill="none" stroke="#59476c" stroke-width="8"/><rect x="55" y="75" width="13" height="30" rx="6" fill="#8f77ad"/><rect x="132" y="75" width="13" height="30" rx="6" fill="#8f77ad"/>';
 let jacket=outfit.id==='outfit-basic'?'':`<path d="m86 132 14 22 14-22 14 6-12 56H84l-12-56z" fill="#ffffff30"/><path d="m100 155 0 40" stroke="#ffffff65" stroke-width="2"/>`;
 if(outfit.id==='outfit-vinyl')jacket+='<circle cx="123" cy="155" r="8" fill="#362d4c"/><circle cx="123" cy="155" r="3" fill="#d9c5ec"/>';
 if(outfit.id==='outfit-silver')jacket+='<path d="m124 143 3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z" fill="#715c96"/>';
 if(outfit.id==='outfit-neon')jacket+='<path d="m65 158 24-11 10 15 22-17 16 12" fill="none" stroke="#e6dc87" stroke-width="5"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Dein Disco-Avatar">${backdrop}${hairBack}<path d="M45 195v-25q0-34 41-39h28q41 5 41 39v25" fill="${outfit.color}"/>${jacket}<path d="M86 115v21q14 15 28 0v-21" fill="${skin}"/><ellipse cx="65" cy="90" rx="7" ry="10" fill="${skin}"/><ellipse cx="135" cy="90" rx="7" ry="10" fill="${skin}"/><path d="M65 73q0-25 35-25t35 25v26q-3 31-35 33-32-2-35-33z" fill="${skin}"/>${hairFront}<g fill="#302b34"><circle cx="84" cy="86" r="3"/><circle cx="116" cy="86" r="3"/></g><path d="M91 107q9 7 18 0" fill="none" stroke="#7b443e" stroke-width="2.5" stroke-linecap="round"/><path d="m100 89-3 10h5" fill="none" stroke="#9a6653" stroke-width="2" stroke-linecap="round"/>${extras}</svg>`;
}
const COAT_COLORS=['#e7c594','#d8a9a7','#a7b8c8','#b4cbb4','#bcaed4','#d9cdbd'];
function animalSvg(a,f){const coat=COAT_COLORS[a.tone]||COAT_COLORS[2],eye=HAIR_COLORS[a.hairColor]||HAIR_COLORS[0],outfit=CATALOG.find(i=>i.id===a.outfit)||CATALOG[0],bg=CATALOG.find(i=>i.id===a.background)||CATALOG.find(i=>i.id==='bg-studio'),line='#34465a';let back='',ear='',head='',face='',extra='';
 const earsPoint=`<path d="m57 68 1-37 29 23m26 0 29-23 1 37" fill="${coat}" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>`;
 if(['wolf','fox'].includes(f.kind))ear=earsPoint;
 if(f.kind==='rabbit')ear=`<rect x="65" y="13" width="22" height="69" rx="11" fill="${coat}" stroke="${line}" stroke-width="2.5"/><rect x="112" y="13" width="22" height="69" rx="11" fill="${coat}" stroke="${line}" stroke-width="2.5"/><path d="M76 24v38m47-38v38" stroke="#d99eae" stroke-width="7" stroke-linecap="round"/>`;
 if(['donkey','horse','deer','goat','bull'].includes(f.kind))ear=`<path d="M64 72q-27-5-21-26 21 0 31 18m52 0q10-18 31-18 6 21-21 26" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(['bull','goat'].includes(f.kind))ear+=`<path d="M64 60q-20-9-8-29 1 18 22 17m43 0q21 1 22-17 12 20-8 29" fill="#e8dbb5" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='deer')ear+='<path d="M73 58 61 27m1 3-13-9m16 20-14-5m76 22 12-31m-1 3 13-9m-16 20 14-5" fill="none" stroke="#937352" stroke-width="7" stroke-linecap="round"/>';
 if(f.kind==='dog')ear=`<path d="M65 60Q34 46 38 91q4 27 22 13m75-44q31-14 27 31-4 27-22 13" fill="#8c7b72" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='sheep'){ear=`<path d="M61 72 39 64q-5 23 23 25m77-17 22-8q5 23-23 25" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;back=[48,67,88,109,130,150].map((x,i)=>`<circle cx="${x}" cy="${55+(i%2)*4}" r="18" fill="#f0e7d7" stroke="${line}" stroke-width="2"/>`).join('');}
 if(f.kind==='lion')back='<path d="m100 29 16 9 20-2 7 19 17 10-3 21 10 17-14 16-5 20-22 1-17 12-17-12-22-1-5-20-14-16 10-17-3-21 17-10 7-19 20 2z" fill="#b88c56" stroke="#6e573f" stroke-width="2.5"/>';
 if(f.kind==='elephant')ear=`<ellipse cx="53" cy="87" rx="23" ry="36" fill="${coat}" stroke="${line}" stroke-width="2.5"/><ellipse cx="147" cy="87" rx="23" ry="36" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(['bird','longbird'].includes(f.kind))ear='<path d="m85 53 3-17 12 14 12-14 3 17" fill="#a5b5ca" stroke="#34465a" stroke-width="2"/>';
 if(f.attribute==='wings')back+='<path d="M60 148Q21 142 16 98q18 5 31 20-11-26-7-42 27 17 35 50m65 22q39-6 44-50-18 5-31 20 11-26 7-42-27 17-35 50" fill="#ebe5ef" stroke="#a9a3bc" stroke-width="2.5"/>';
 if(f.kind==='whale')ear='<path d="M60 110q-34-2-34-23 22 0 38 11m72 0q16-11 38-11 0 21-34 23" fill="#94b4ce" stroke="#34465a" stroke-width="2.5"/>';
 head=`<ellipse cx="100" cy="88" rx="45" ry="42" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='snake')head=`<path d="M59 85q0-38 42-38 48 0 47 39 0 42-49 46-43-4-40-47" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='frog')head=`<ellipse cx="100" cy="92" rx="50" ry="39" fill="${coat}" stroke="${line}" stroke-width="2.5"/><circle cx="70" cy="60" r="20" fill="${coat}" stroke="${line}" stroke-width="2.5"/><circle cx="130" cy="60" r="20" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='crocodile')head=`<path d="M59 62q28-20 70 0l12 24 22 14q-2 31-62 31-47-3-47-35z" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(f.kind==='penguin')head=`<ellipse cx="100" cy="85" rx="47" ry="46" fill="#3c4a5e" stroke="${line}" stroke-width="2.5"/><path d="M99 71q-29-40-34 9-4 41 35 48 40-8 35-48-5-49-36-9" fill="#f2ece0"/>`;
 if(['wolf','fox','dog','horse','donkey','bull','goat','deer','lion'].includes(f.kind))face=`<ellipse cx="100" cy="108" rx="29" ry="18" fill="#f4e7d2"/><path d="m94 103 12 0-6 7z" fill="#514353"/><path d="M100 110v5m-12-1q6 7 12 1 6 6 12-1" fill="none" stroke="#70535b" stroke-width="2" stroke-linecap="round"/>`;
 if(f.kind==='elephant')face=`<path d="M91 99v32q0 20 22 11l-3-9q-7 3-7-5v-29" fill="${coat}" stroke="${line}" stroke-width="2.5"/>`;
 if(['bird','longbird','penguin'].includes(f.kind))face=`<path d="m89 101 22 0-11 14z" fill="#d7aa66" stroke="#6d604e" stroke-width="2"/>`;
 if(f.kind==='longbird')face='<path d="m92 100 39 6-31 8z" fill="#cb9567" stroke="#6d604e" stroke-width="2"/>';
 if(!face)face='<path d="M91 108q9 8 18 0" fill="none" stroke="#70535b" stroke-width="2.5" stroke-linecap="round"/>';
 if(f.kind==='snake')face+='<path d="M100 119v12m0-3-5 5m5-5 5 5" fill="none" stroke="#bf7182" stroke-width="2.5" stroke-linecap="round"/>';
 if(f.attribute==='threeheads')back+=`<g transform="translate(-5 48) scale(.6)"><ellipse cx="100" cy="88" rx="45" ry="42" fill="${coat}" stroke="${line}" stroke-width="3"/><circle cx="83" cy="84" r="4" fill="${line}"/><circle cx="117" cy="84" r="4" fill="${line}"/></g><g transform="translate(85 48) scale(.6)"><ellipse cx="100" cy="88" rx="45" ry="42" fill="${coat}" stroke="${line}" stroke-width="3"/><circle cx="83" cy="84" r="4" fill="${line}"/><circle cx="117" cy="84" r="4" fill="${line}"/></g>`;
 const eyes=f.kind==='frog'?'<circle cx="70" cy="59" r="8" fill="white"/><circle cx="130" cy="59" r="8" fill="white"/><circle cx="71" cy="61" r="4" fill="#35465b"/><circle cx="129" cy="61" r="4" fill="#35465b"/>':`<g fill="white" stroke="${line}" stroke-width="1.7"><ellipse cx="82" cy="85" rx="10" ry="13"/><ellipse cx="118" cy="85" rx="10" ry="13"/></g><g fill="${eye}"><ellipse cx="83" cy="88" rx="6" ry="9"/><ellipse cx="117" cy="88" rx="6" ry="9"/></g><g fill="white"><circle cx="81" cy="83" r="2.5"/><circle cx="115" cy="83" r="2.5"/></g>`;
 if(a.accessory==='glasses-round')extra='<g fill="none" stroke="#5b426c" stroke-width="3"><circle cx="82" cy="85" r="15"/><circle cx="118" cy="85" r="15"/><path d="M97 84h6"/></g>';
 if(a.accessory==='glasses-star')extra='<path d="m81 68 6 10 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2z m38 0 6 10 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2z" fill="#c6a5d7" stroke="#6c4f83" stroke-width="2"/>';
 if(a.accessory==='headphones')extra='<path d="M53 85V72q0-40 47-40t47 40v13" fill="none" stroke="#77618d" stroke-width="7"/><rect x="47" y="75" width="13" height="30" rx="6" fill="#9e83b7"/><rect x="140" y="75" width="13" height="30" rx="6" fill="#9e83b7"/>';
 let deco=f.attribute==='twins'?'<circle cx="87" cy="162" r="7" fill="#e2bd90"/><circle cx="112" cy="162" r="7" fill="#e2bd90"/><path d="M77 178q10-16 20 0m5 0q10-16 20 0" stroke="#eee1c8" stroke-width="8" stroke-linecap="round" fill="none"/>':'';
 if(outfit.id==='outfit-silver')deco+='<path d="m127 151 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#735b94"/>';
 if(outfit.id==='outfit-vinyl')deco+='<circle cx="128" cy="158" r="9" fill="#352e48"/><circle cx="128" cy="158" r="3" fill="#c9a6d7"/>';
 if(outfit.id==='outfit-neon')deco+='<path d="m60 165 24-14 16 15 18-16 22 13" stroke="#e3d88f" stroke-width="5" fill="none"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Comicfigur"><rect x="5" y="5" width="190" height="190" rx="36" fill="${bg.color}"/>${back}<path d="M44 195v-28q0-30 42-35h28q42 5 42 35v28" fill="${outfit.color}"/><path d="M80 134q20 15 40 0" stroke="#ffffff70" stroke-width="4" fill="none"/>${ear}${head}${eyes}${face}<ellipse cx="65" cy="102" rx="8" ry="4" fill="#d995a4" opacity=".4"/><ellipse cx="135" cy="102" rx="8" ry="4" fill="#d995a4" opacity=".4"/>${extra}${deco}</svg>`;
}
function attributeSvg(f){const x=f.attribute;let d='';if(x==='laurel'||x==='grain')d='<path d="M67 56q5-23 21-22m45 22q-5-23-21-22" stroke="#8a9c62" stroke-width="7" fill="none" stroke-dasharray="7 3"/>';if(x==='crown'||x==='flowers')d='<path d="m65 53-2-20 18 10 18-18 18 18 20-10-3 20z" fill="#d7bb70" stroke="#8b764d" stroke-width="2"/>';if(x==='helmet')d='<path d="M60 74q-3-37 41-37 43 0 40 37l-14-6v-8H76v8z" fill="#a7b9c7" stroke="#4c5e72" stroke-width="2"/><path d="M85 37q12-26 31 1" stroke="#b25e64" stroke-width="10" fill="none"/>';if(x==='wingcap')d='<path d="M62 59q37-34 76 0" fill="#a6a7c9"/><path d="m64 55-24-14 8 22 15 9m73-17 24-14-8 22-15 9" fill="#e6e0ed" stroke="#a29db6" stroke-width="2"/>';if(x==='moon')d='<path d="M108 31q-15 15 3 25-27-3-24-21 7 5 21-4" fill="#e2cf9c"/>';if(x==='snakes')d='<g fill="none" stroke="#719b83" stroke-width="9" stroke-linecap="round"><path d="M69 65Q47 34 65 31q17 3 5 17m18 10Q71 13 90 17q15 5 0 19m24 22q19-45 26-30 8 20-9 17m1 20q26-17 27 0"/></g><g fill="#34465a"><circle cx="66" cy="31" r="2"/><circle cx="90" cy="17" r="2"/><circle cx="139" cy="28" r="2"/></g>';const symbols={bolt:'ϟ',trident:'♆',scroll:'≋',quill:'✎',rose:'✿',grapes:'●',hammer:'⚒',flame:'✦',sun:'☀',lyre:'♮',ring:'◉',dagger:'†',darkcloak:'◆',lionhood:'♌',twins:'••'};if(symbols[x])d+=`<text x="146" y="178" font-size="31" fill="${x==='bolt'?'#d7b95d':'#6e6089'}" text-anchor="middle">${symbols[x]}</text>`;return d;}
function avatarSvg(a,options={}){a={...defaultAvatar(),...a};if(typeof window!=='undefined'){if(window.DiscoAvatarArt){if(!RELEASED_FIGURES.has(a.figure))a.figure='wolf';return window.DiscoAvatarArt.render(a,options);}return '<svg viewBox="0 0 200 200" role="img" aria-label="Disco"><rect width="200" height="200" rx="30" fill="#dcebe9"/><text x="100" y="140" text-anchor="middle" font-family="Georgia,serif" font-size="130" fill="#193247">d</text></svg>';}const f=FIGURES.find(f=>f.id===a.figure)||FIGURES.find(f=>f.id==='wolf');if(f.kind!=='human')return animalSvg(a,f);return humanSvg(a,options).replace('</svg>',attributeSvg(f)+'</svg>');}

function crewSvg(id){return avatarSvg({...defaultAvatar(),figure:id}).replace(/<\/svg>$/,'<rect x="7" y="7" width="186" height="186" rx="35" fill="none" stroke="#c6a15d" stroke-width="5"/></svg>');}

return {FIGURES,availableFigures,COSMETICS_RELEASED,RELEASED_FIGURES,COAT_COLORS,TONES,HAIR_COLORS,HAIRS,CATALOG,CREW,empty,defaultAvatar,balances,award,purchase,owned,purchaseRecords,purchaseIdentity,selectFigure,withAvatar,scopeFor,eligible,clean,merge,everSeen,unlocked,avatarSvg,crewSvg};
});
