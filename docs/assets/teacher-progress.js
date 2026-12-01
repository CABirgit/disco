(() => {
  'use strict';
  if(window.DiscoTeacherProgress)return;
  const cloud=()=>window.DiscoCloud;
  const teacher=()=>cloud()?.user?.role==='teacher';
  const userId=()=>String(cloud()?.user?.id||'');
  const count=v=>Math.max(0,Number(v)||0);
  const el=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  let owner='',epoch=0,snapshot=null,flight=null,error='',loading=false,query='',expanded=new Set(),section;
  function current(s){return owner===s.id&&epoch===s.epoch&&userId()===s.id&&teacher();}
  function account(){const id=teacher()?userId():'';if(id!==owner){clear();owner=id;}return !!owner;}
  function clear(){epoch++;owner='';snapshot=null;flight=null;error='';loading=false;query='';expanded=new Set();if(section)section.replaceChildren();}
  function reset(){clear();if(section)section.hidden=true;}
  function button(text,fn,cls='button secondary'){const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function mount(){if(section?.isConnected)return true;const users=document.getElementById('teacher-users');if(!users)return false;section=el('section','panel tp-section');section.id='teacher-progress';section.setAttribute('aria-labelledby','tp-title');const parent=users.closest('section');parent?.parentNode.insertBefore(section,parent);return !!section.isConnected;}
  function date(value){if(value==null||value===0||value==='')return '—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('de-AT',{dateStyle:'short',timeStyle:'short'}).format(d);}
  function total(student,key){return (student.books||[]).reduce((sum,b)=>sum+count(b[key]),0)+count(student.reading?.[key])+count(student.grammar?.[key])+count(student.culture?.[key]);}
  function displayName(s){return [s.firstName,s.lastName].filter(Boolean).join(' ').trim()||s.username||'Lernkonto';}
  function cell(tag,text,label){const n=el(tag,'',text);if(label)n.dataset.label=label;return n;}
  function metrics(source,includeKnown=false){
    const list=el('dl','tp-metrics');
    for(const [key,label]of [['total','Gesamt'],['seen','Bearbeitet'],...(includeKnown?[['known','Zuletzt gewusst']]:[]),['due','Fällig'],['difficult','Noch üben']]){const group=el('div');group.append(el('dt','',label),el('dd','',String(count(source?.[key]))));list.append(group);}return list;
  }
  function lessonTable(book){
    const table=el('table','tp-lessons');const caption=el('caption','','Lektionen · '+book.book);table.append(caption);
    const head=el('thead'),hr=el('tr');for(const label of ['Lektion','Gesamt','Bearbeitet','Zuletzt gewusst','Fällig','Noch üben']){const th=cell('th',label);th.scope='col';hr.append(th);}head.append(hr);table.append(head);
    const body=el('tbody');for(const lesson of book.lessons||[]){const row=el('tr');for(const [key,label]of [['lesson','Lektion'],['total','Gesamt'],['seen','Bearbeitet'],['known','Zuletzt gewusst'],['due','Fällig'],['difficult','Noch üben']])row.append(cell(key==='lesson'?'th':'td',String(count(lesson[key])),label));row.firstChild.scope='row';body.append(row);}table.append(body);return table;
  }
  function detail(s,index){
    const wrap=el('div','tp-detail');wrap.id='tp-detail-'+index;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Lernfortschritt von '+displayName(s));
    const books=el('div','tp-books');
    for(const b of s.books||[]){const article=el('section','tp-book'),head=el('div','tp-book-heading');head.append(el('h3','',b.book),el('span','tp-percent',Math.round(Math.min(100,count(b.percent)))+' % bearbeitet'));article.append(head);
      const progress=el('progress');progress.max=100;progress.value=Math.min(100,count(b.percent));progress.setAttribute('aria-label',b.book+': '+Math.round(count(b.percent))+' Prozent bearbeitet');article.append(progress,metrics(b,true));
      if(b.lessons?.length)article.append(lessonTable(b));else article.append(el('p','tp-note','Keine Lektionen vorhanden.'));books.append(article);
    }
    wrap.append(books);const extra=el('div','tp-extra');for(const[key,label]of [['grammar','Grammatik'],['reading','Übersetzungsübungen'],['culture','Kulturkunde'],['games','Lateinspiele'],['it','IT-Training']]){const box=el('section','tp-activity');box.append(el('h3','',label),metrics(s[key],true));extra.append(box);}wrap.append(extra);return wrap;
  }
  function renderRows(){
    const host=section?.querySelector('.tp-results');if(!host)return;host.replaceChildren();if(!snapshot)return;
    const students=(snapshot.students||[]).filter(s=>[displayName(s),s.username].join(' ').toLocaleLowerCase('de-AT').includes(query.toLocaleLowerCase('de-AT')));
    const summary=el('p','tp-result-count',students.length+(students.length===1?' Lernkonto':' Lernkonten'));host.append(summary);
    if(!students.length){host.append(el('p','tp-note',query?'Kein passender Name gefunden.':'Noch keine Lernkonten vorhanden.'));return;}
    const table=el('table','tp-overview');const caption=el('caption','tp-visually-hidden','Lernfortschritt der Lernenden');table.append(caption);const thead=el('thead'),heading=el('tr');
    for(const label of ['Name','Bearbeitet','Zuletzt gewusst','Fällig','Noch üben','Letzte Lernaktivität','Letzte Anmeldung']){const th=cell('th',label);th.scope='col';heading.append(th);}thead.append(heading);table.append(thead);const tbody=el('tbody');
    students.forEach((s,index)=>{
      const row=el('tr','tp-student'),nameCell=el('th','tp-name-cell');nameCell.scope='row';
      const toggle=button(displayName(s),()=>{if(expanded.has(s.id))expanded.delete(s.id);else expanded.add(s.id);renderRows();section.querySelector('[data-student-index="'+index+'"]')?.focus();},'tp-name-button');
      toggle.dataset.studentIndex=String(index);toggle.setAttribute('aria-expanded',String(expanded.has(s.id)));toggle.setAttribute('aria-controls','tp-detail-'+index);nameCell.append(toggle);
      toggle.setAttribute('aria-label',displayName(s));
      const meta=el('span','tp-username',s.username||'');nameCell.append(meta);if(s.disabled)nameCell.append(el('span','tp-disabled','Zugang gesperrt'));row.append(nameCell);
      for(const[key,label]of [['seen','Bearbeitet'],['known','Zuletzt gewusst'],['due','Fällig'],['difficult','Noch üben']])row.append(cell('td',String(total(s,key)),label));
      row.append(cell('td',date(s.lastLearningAt),'Letzte Lernaktivität'),cell('td',date(s.lastLoginAt),'Letzte Anmeldung'));row.addEventListener('click',e=>{if(!e.target.closest('button'))toggle.click();});tbody.append(row);
      const detailRow=el('tr','tp-detail-row');detailRow.hidden=!expanded.has(s.id);const td=el('td');td.colSpan=7;if(expanded.has(s.id))td.append(detail(s,index));else{const target=el('div');target.id='tp-detail-'+index;td.append(target);}detailRow.append(td);tbody.append(detailRow);
    });table.append(tbody);host.append(table);
  }
  function render(){
    if(!mount())return;section.hidden=!owner;if(!owner){section.replaceChildren();return;}
    if(!section.querySelector('#tp-title')){
      const heading=el('div','tp-heading'),titles=el('div');titles.append(el('p','tp-kicker','LERNSTAND'),el('h2','','Lernfortschritt'));titles.lastChild.id='tp-title';const reload=button('Aktualisieren',()=>refresh());reload.id='tp-refresh';heading.append(titles,reload);section.append(heading);
      section.append(el('p','tp-note','Klicke auf einen Namen, um die Lektionen anzusehen.'));
      const search=el('div','tp-search'),label=el('label','','Name suchen'),input=el('input');input.type='search';input.id='tp-search';input.autocomplete='off';input.placeholder='Vorname, Nachname oder Benutzername';label.htmlFor=input.id;input.value=query;input.addEventListener('input',()=>{query=input.value;renderRows();});search.append(label,input);section.append(search,el('div','tp-results'));
      const status=el('p','tp-status');status.id='tp-status';status.setAttribute('role','status');section.append(status);
    }
    const reload=section.querySelector('#tp-refresh');reload.disabled=loading;
    section.querySelector('#tp-status').textContent=error||(loading?'Lernfortschritt wird geladen …':snapshot?.generatedAt?'Stand: '+date(snapshot.generatedAt):'');
    section.setAttribute('aria-busy',String(loading));renderRows();
  }
  async function refresh(){
    if(!account()){render();return null;}if(flight)return flight;
    const guard={id:owner,epoch};loading=true;error='';render();
    const request=(async()=>{
      await Promise.resolve();
      try{const response=await cloud().api('/api/teacher/progress');if(!current(guard))return null;snapshot={students:Array.isArray(response.students)?response.students:[],generatedAt:response.generatedAt};error='';return snapshot;}
      catch(e){if(current(guard)){if(e.status===403){snapshot=null;error='Diese Übersicht ist nur für die Lehrkraft verfügbar.';}else error='Der Lernfortschritt konnte gerade nicht geladen werden. Bitte versuche es erneut.';}return null;}
      finally{if(current(guard)&&flight===request){loading=false;flight=null;render();}}
    })();flight=request;return request;
  }
  window.DiscoTeacherProgress={refresh,reset};
  window.addEventListener('disco:view',e=>{account();if(e.detail==='teacher')refresh();else if(!owner)render();});
  window.addEventListener('disco:login',()=>{account();render();if(document.body.dataset.view==='teacher')refresh();});
  window.addEventListener('disco:logout',reset);
  const start=()=>{mount();account();render();if(owner&&document.body.dataset.view==='teacher')refresh();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
