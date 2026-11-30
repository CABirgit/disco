(()=>{'use strict';
function plain(html){const div=document.createElement('div');window.Disco.setHTML(div,html);for(const node of div.querySelectorAll('div,p,li,br'))node.prepend(document.createTextNode(' '));return div.textContent.replace(/\s+/g,' ').trim();}
function questionText(card){if(card.kind!=='vocab')return plain(card.front);const div=document.createElement('div');window.Disco.setHTML(div,card.front);const genders=[...div.querySelectorAll('.gender-forms>span')].map(n=>n.textContent.trim()).filter(Boolean);if(genders.length===3)return genders.join(', ');const head=div.querySelector('.vocab-head')?.textContent.trim();if(head)return head;const parts=[...div.querySelectorAll('.principal-parts>span')];if(parts.length>1)return parts[1].textContent.trim();return plain(card.front).split(/Stammformen/)[0].trim();}
function family(card){const front=plain(card.front),detail=String(card.detail||'');if(card.kind==='vocab'){if(card.front.includes('principal-parts')||/Konjugation|Deponens/.test(detail))return 'verb';if(/Adverb|adv\./i.test(detail))return 'adverb';if(/Präposition|praep\./i.test(detail))return 'preposition';if(card.front.includes('gender-forms')||/Adjektiv|einendig|zweiendig|dreiendig|a\/o-Deklination/i.test(detail))return 'adjective';if(/Substantiv|Deklination|Genitiv|Genetiv/i.test(detail))return 'noun';return 'word';}if(/Person|Perfekt|PPP|Supin|Konjug|Indikativ|Konjunktiv|Imperativ|Infinitiv|Stammform/i.test(front))return 'verbform';if(/Adverb/i.test(front))return 'adverbform';return 'nominalform';}
function compatible(card,other){return card.kind===other.kind&&(card.kind==='vocab'||other.area==='Formenbildung')&&family(card)===family(other);}
function cached(fn){const cache=new Map();return card=>{if(!cache.has(card.id))cache.set(card.id,fn(card));return cache.get(card.id);};}
questionText=cached(questionText);family=cached(family);
const lemma=cached(card=>plain(card.front).split(':')[0].trim().toLowerCase()),answerText=cached(card=>window.Disco.textHTML(card.answer));
function sameLemma(a,b){return lemma(a)===lemma(b);}
window.DiscoQuizQuestions={questionText,family,compatible,sameLemma,plain,answerText};
})();
