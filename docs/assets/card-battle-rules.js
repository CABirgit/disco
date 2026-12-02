(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoBattleRules=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const STATS={strength:'Kraft',speed:'Tempo',wit:'Klugheit',skill:'Geschick'},RARITY={bronze:1,silver:1.12,gold:1.28,holo:1.48,mythic:1.72};
// These are explicit game classes. They do not assert universal facts about ancient religion.
const TYPES={jagd:{name:'Jagd',beats:'tier'},tier:{name:'Tierinstinkt',beats:'technik'},technik:{name:'Erfindung',beats:'kraft'},kraft:{name:'Kraft',beats:'schutz'},schutz:{name:'Schutz',beats:'magie'},magie:{name:'Magie',beats:'list'},list:{name:'List',beats:'kunst'},kunst:{name:'Kunst',beats:'jagd'}};
const TALENTS={hunter:{name:'Jägerin',text:'Vorteil gegen Tiere; gegen Menschen und Helden ist die Jagdtaktik weniger wirksam.'},logic:{name:'Gute Argumente',text:'Besonders wirksam beim Überlisten; reine Kraftproben liegen dieser Fähigkeit weniger.'},cunning:{name:'Listiger Plan',text:'Stärker beim Überlisten eines kräftigen Gegners; direkte Kraftproben bleiben schwierig.'},predator:{name:'Raubtierinstinkt',text:'Vorteil in der Kraftprobe gegen Tiere; geschicktes Ausweichen kann diesen Vorteil abfangen.'},agile:{name:'Wendige Schritte',text:'Vorteil auf engem Gelände und beim Ausweichen; kein zusätzlicher Vorteil in der Kraftprobe.'},flight:{name:'Flug',text:'Vorteil auf offenem Gelände; enge, überdachte Wege schränken den Flug ein.'},water:{name:'Wasserwesen',text:'Vorteil am Flussufer und im Hafen; auf felsigen Wegen weniger beweglich.'},guardian:{name:'Wachsamkeit',text:'Vorteil beim Geschick gegen Magie; weniger wirksam gegen rohe Kraft.'},armour:{name:'Widerstandsfähiges Fell',text:'Vorteil in der Kraftprobe; Erfindungsgabe kann den Schutz umgehen.'},maze:{name:'Orientierung',text:'Vorteil in verwinkelten Durchgängen; geringer Nutzen auf offenem Gelände.'},gaze:{name:'Versteinernder Blick',text:'Vorteil gegen rohe Kraft; erfinderische Gegenüber können den direkten Blick vermeiden.'},regrowth:{name:'Erneuerung',text:'Vorteil gegen Kraft; schwächer gegen eine technisch durchdachte Lösung.'},storm:{name:'Himmelsmacht',text:'Vorteil auf offenem Gelände; geschützte Wege bremsen den Vorteil.'},love:{name:'Gefühle bewegen',text:'Vorteil beim Überlisten kräftiger Gegenüber; weniger wirksam gegen aufmerksamen Schutz.'},song:{name:'Musik',text:'Vorteil gegen Tier- und Wächterkarten; List kann die Darbietung unterbrechen.'},craft:{name:'Erfindungsgabe',text:'Vorteil beim Geschick gegen Kraft und in der Schmiede; Tierinstinkt kann starre Pläne durchkreuzen.'},nature:{name:'Naturverbunden',text:'Vorteil am Flussufer und im Hafen; weniger wirksam gegen technische Lösungen.'},warrior:{name:'Kampftraining',text:'Vorteil in der Kraftprobe gegen Ungeheuer; List bleibt eine Gefahr.'},leader:{name:'Vorausschau',text:'Vorteil beim Überlisten; auf unbekanntem engem Gelände ist der Plan weniger sicher.'},display:{name:'Wirkungsvoller Auftritt',text:'Vorteil im Forum; eine List kann die Wirkung brechen.'}};
const TACTICS=[{id:'strength',name:'Kraftprobe',hint:'Viel Kraft hilft. Ein schneller Gegner kann ausweichen.'},{id:'speed',name:'Ausweichen',hint:'Besonders wirksam, wenn du schneller als dein Gegenüber bist.'},{id:'wit',name:'Überlisten',hint:'Klugheit hilft besonders gegen stärkere, weniger aufmerksame Gegner.'},{id:'skill',name:'Geschickt handeln',hint:'Geschick verbindet genaue Bewegungen mit einem guten Plan.'}];
const ARENAS=[{id:'open',name:'Offene Ebene',focus:'speed',text:'Viel Platz für Tempo und Flug.'},{id:'rocks',name:'Felsiger Pfad',focus:'skill',text:'Enges Gelände belohnt sichere, geschickte Schritte.'},{id:'forum',name:'Im Forum',focus:'wit',text:'Überzeugende Ideen und ein guter Auftritt helfen.'},{id:'river',name:'Am Flussufer',focus:'speed',text:'Wasserkenntnis und schnelle Bewegungen sind nützlich.'},{id:'maze',name:'Im Labyrinth',focus:'wit',text:'Orientierung und Klugheit zählen mehr als freie Flugbahnen.'},
{id:'forest',name:'Waldpfad',focus:'wit',terrain:'rocks',text:'Dichte Stämme und verborgene Abzweigungen bieten Deckung.'},
{id:'temple',name:'Verlassener Tempelhof',focus:'skill',terrain:'maze',text:'Säulen, Stufen und schmale Zugänge verlangen genaue Bewegungen.'},
{id:'harbor',name:'Zwischen den Hafenstegen',focus:'speed',terrain:'river',text:'Schmale Stege und offenes Wasser bieten verschiedene Wege.'},
{id:'forge',name:'In der Schmiede',focus:'skill',terrain:'forge',text:'Werkbänke und Ambosse begrenzen den Platz; ein genauer Plan hilft.'},
{id:'snow',name:'Verschneiter Bergrücken',focus:'skill',terrain:'rocks',text:'Glatter Boden und tiefer Schnee erschweren schnelle Richtungswechsel.'},
{id:'vineyard',name:'Zwischen den Weinreben',focus:'wit',terrain:'rocks',text:'Die Reihen verbergen Bewegungen; zwischen ihnen öffnen sich schmale Wege.'},
{id:'cave',name:'Echogrotte',focus:'wit',terrain:'maze',text:'Widerhall und niedrige Durchgänge erschweren die Orientierung.'}];
const round=n=>Math.round(n*10)/10,clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function effective(entry,rarity){const factor=RARITY[rarity]||1;return Object.fromEntries(Object.entries(entry.stats).map(([k,v])=>[k,round(v*factor)]));}
function matchupType(type){return {strength:TYPES[type]?.beats,weakness:Object.keys(TYPES).find(k=>TYPES[k].beats===type)};}
function evaluate(entry,rarity,tactic,opponent,opponentRarity,arenaId,knowledge=false){
 if(!TACTICS.some(t=>t.id===tactic))throw Error('Unbekannte Taktik.');const a=effective(entry,rarity),b=effective(opponent,opponentRarity),arena=ARENAS.find(x=>x.id===arenaId)||ARENAS[0];
 const basis=tactic==='skill'?.6*a.skill+.25*a.wit+.15*a.speed:.72*a[tactic]+.28*a.skill;let score=basis;const effects=[];
 const bonus=(label,n)=>{if(!n)return;score+=n;effects.push({label,points:round(n)});};
 if(tactic==='speed')bonus('Tempovorteil gegenüber dem Gegner',clamp((a.speed-b.speed)*.3,-12,20));
 if(tactic==='wit')bonus('Klugheit gegenüber dem Gegner',clamp((a.wit-b.wit)*.3,-12,20));
 if(tactic==='skill')bonus('Geschick gegenüber dem Gegner',clamp((a.skill-b.skill)*.2,-10,15));
 if(tactic==='strength'){bonus('Kraft gegenüber dem Gegner',clamp((a.strength-b.strength)*.2,-12,18));bonus('Gegner kann durch sein höheres Tempo ausweichen',-clamp((b.speed-a.speed)*.18,0,15));}
 if(TYPES[entry.type]?.beats===opponent.type)bonus(TYPES[entry.type].name+' gegen '+TYPES[opponent.type].name,basis*.1);
 if(TYPES[opponent.type]?.beats===entry.type)bonus('Schwäche gegen '+TYPES[opponent.type].name,-basis*.1);
 let talent=0;const t=entry.talent,terrain=arena.terrain||arena.id;
 if(t==='hunter'){if(opponent.category==='animal')talent+=.14;if(['human','hero'].includes(opponent.category))talent-=.08;}
 if(t==='logic'&&tactic==='wit')talent+=.08;
 if(t==='cunning'&&tactic==='wit'&&b.strength>a.strength)talent+=.1;
 if(t==='predator'&&tactic==='strength'&&opponent.category==='animal')talent+=.08;
 if(t==='agile'&&(terrain==='rocks'||tactic==='speed'))talent+=.07;
 if(t==='flight')talent+=terrain==='open'?.08:terrain==='maze'?-.06:0;
 if(t==='water')talent+=terrain==='river'?.1:terrain==='rocks'?-.06:0;
 if(t==='guardian'&&tactic==='skill'&&opponent.type==='magie')talent+=.08;
 if(['armour','regrowth'].includes(t))talent+=opponent.type==='kraft'?.08:opponent.type==='technik'?-.07:0;
 if(t==='maze')talent+=terrain==='maze'?.1:terrain==='open'?-.05:0;
 if(t==='gaze')talent+=opponent.type==='kraft'?.1:opponent.type==='technik'?-.08:0;
 if(t==='storm')talent+=terrain==='open'?.08:terrain==='maze'?-.05:0;
 if(t==='love')talent+=tactic==='wit'&&opponent.type==='kraft'?.1:opponent.type==='schutz'?-.06:0;
 if(t==='song')talent+=opponent.category==='animal'||opponent.talent==='guardian'?.1:opponent.type==='list'?-.07:0;
 if(t==='craft'){talent+=tactic==='skill'&&opponent.type==='kraft'?.1:opponent.type==='tier'?-.05:0;if(terrain==='forge'&&tactic==='skill')talent+=.06;}
 if(t==='nature')talent+=terrain==='river'?.07:opponent.type==='technik'?-.05:0;
 if(t==='warrior')talent+=tactic==='strength'&&opponent.category==='monster'?.08:opponent.type==='list'?-.05:0;
 if(t==='leader')talent+=tactic==='wit'?.06:terrain==='maze'?-.04:0;
 if(t==='display')talent+=terrain==='forum'?.08:opponent.type==='list'?-.05:0;
 bonus(TALENTS[t]?.name||'Besondere Fähigkeit',basis*talent);
 if(tactic===arena.focus)bonus('Passende Taktik für '+arena.name,basis*.06);
 if(knowledge)bonus('Lernfrage richtig beantwortet',basis*.08);
 return {score:round(Math.max(0,score)),basis:round(basis),stats:a,effects};
}
function resolve(a,b,arena){const left=evaluate(a.entry,a.rarity,a.tactic,b.entry,b.rarity,arena,a.knowledge),right=evaluate(b.entry,b.rarity,b.tactic,a.entry,a.rarity,arena,b.knowledge);return {left,right,winner:Math.abs(left.score-right.score)<.1?'tie':left.score>right.score?'left':'right'};}
return {STATS,RARITY,TYPES,TALENTS,TACTICS,ARENAS,effective,matchupType,evaluate,resolve};});
