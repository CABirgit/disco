(() => {
  'use strict';
  if(window.DiscoTeacherProgress)return;
  const cloud=()=>window.DiscoCloud;
  const teacher=()=>cloud()?.user?.role==='teacher';
  const userId=()=>String(cloud()?.user?.id||'');
  const count=v=>Math.max(0,Number(v)||0);
  const el=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  let owner='',epoch=0,classRevision=0,refreshQueued=false,snapshot=null,flight=null,error='',loading=false,query='',expanded=new Set(),reviewKind='grammarTopics',reviewMinimum=2,reviewShown=8,commonEpoch=0,section;
  function current(s){return owner===s.id&&epoch===s.epoch&&userId()===s.id&&teacher();}
  function account(){const id=teacher()?userId():'';if(id!==owner){clear();owner=id;}return !!owner;}
  function clear(){epoch++;classRevision=0;refreshQueued=false;owner='';snapshot=null;flight=null;error='';loading=false;query='';expanded=new Set();reviewKind='grammarTopics';reviewMinimum=2;reviewShown=8;commonEpoch++;if(section)section.replaceChildren();}
  function reset(){clear();if(section)section.hidden=true;}
  function button(text,fn,cls='button secondary'){const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function mount(){if(section?.isConnected)return true;const users=document.getElementById('teacher-users');if(!users)return false;section=el('section','panel tp-section');section.id='teacher-progress';section.setAttribute('aria-labelledby','tp-title');const parent=users.closest('section');parent?.parentNode.insertBefore(section,parent);return !!section.isConnected;}
  function date(value){if(value==null||value===0||value==='')return '—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('de-AT',{dateStyle:'short',timeStyle:'short'}).format(d);}
  function total(student,key){return (student.books||[]).reduce((sum,b)=>sum+count(b[key]),0)+count(student.reading?.[key])+count(student.grammar?.[key])+count(student.culture?.[key])+count(student.games?.[key])+count(student.it?.[key]);}
  function displayName(s){return [s.firstName,s.lastName].filter(Boolean).join(' ').trim()||s.username||'Lernkonto';}
  function cell(tag,text,label){const n=el(tag,'',text);if(label)n.dataset.label=label;return n;}
  function beatsSummary(student){
    const wrap=el('div','tp-beats'),value=key=>Number.isSafeInteger(student.beats?.[key])&&student.beats[key]>=0?String(student.beats[key]):'—';
    const earned=el('span','tp-beats-earned');earned.append(el('strong','',value('earned')),el('span','',' gesammelt'));wrap.append(earned,el('span','tp-beats-available',value('balance')+' verfügbar'));return wrap;
  }
  function metrics(source,includeKnown=false){
    const list=el('dl','tp-metrics');
    for(const [key,label]of [['total','Gesamt'],['seen','Bearbeitet'],...(includeKnown?[['known','Zuletzt gewusst']]:[]),['due','Fällig'],['difficult','Noch üben']]){const group=el('div');group.append(el('dt','',label),el('dd','',String(count(source?.[key]))));list.append(group);}return list;
  }
  function lessonTable(book){
    const table=el('table','tp-lessons');const caption=el('caption','','Lektionen · '+book.book);table.append(caption);
    const head=el('thead'),hr=el('tr');for(const label of ['Lektion','Gesamt','Bearbeitet','Zuletzt gewusst','Fällig','Noch üben']){const th=cell('th',label);th.scope='col';hr.append(th);}head.append(hr);table.append(head);
    const body=el('tbody');for(const lesson of book.lessons||[]){const row=el('tr');for(const [key,label]of [['lesson','Lektion'],['total','Gesamt'],['seen','Bearbeitet'],['known','Zuletzt gewusst'],['due','Fällig'],['difficult','Noch üben']])row.append(cell(key==='lesson'?'th':'td',String(count(lesson[key])),label));row.firstChild.scope='row';body.append(row);}table.append(body);return table;
  }
  function needsHelp(report){
    const section=el('section','tp-help-needed'),current=Array.isArray(report?.current)?report.current:[],improved=Array.isArray(report?.improved)?report.improved:[];
    section.append(el('h3','','Wo Hilfe nötig ist'),el('p','tp-note','Hier stehen gespeicherte Aufgaben, die zuletzt falsch gelöst oder mit „Noch üben“ eingeschätzt wurden. Frühere Versuche ohne gespeicherte Bewertung lassen sich nicht nachträglich anzeigen.'));
    function group(entries,title,open){
      const details=el('details','tp-help-group');details.open=open;details.append(el('summary','',title+' · '+entries.length+(entries.length===1?' Aufgabe':' Aufgaben')));
      if(!entries.length){details.append(el('p','tp-note','Derzeit keine gespeicherten Aufgaben in dieser Gruppe.'));return details;}
      const list=el('div','tp-help-list'),more=button('',()=>{shown+=20;draw();});let shown=20;
      function draw(){list.replaceChildren();for(const task of entries.slice(0,shown)){
        const article=el('article','tp-help-card'),top=el('div','tp-help-card-top');top.append(el('p','tp-help-topic',(task.group==='it'?'IT-Training':'Grammatik')+' · '+(task.topic||'')),el('h4','',task.title||'Aufgabe'));article.append(top);
        if(task.textTitle&&!task.title?.includes(task.textTitle))article.append(el('p','tp-help-text-title',task.textTitle));
        if(task.prompt&&!task.title?.endsWith(task.prompt))article.append(el('p','tp-help-prompt',task.prompt));
        if(task.latin){article.append(el('p','tp-help-latin-label',task.latinExcerpt?'Textanfang:':'Lateinische Angabe:'),el('p','tp-help-latin',task.latin));}
        const status=task.lastGrade==='again'?(task.assessment==='automatic'?'Zuletzt nicht richtig gelöst':task.assessment==='self'?'Zuletzt selbst mit „Noch üben“ eingeschätzt':'Zuletzt als „Noch üben“ gespeichert'):(task.assessment==='automatic'?'Zuletzt richtig gelöst':task.assessment==='self'?'Zuletzt selbst als verstanden eingeschätzt':'Zuletzt als „Gewusst“ gespeichert');
        article.append(el('p','tp-help-state',status+(task.lastGrade==='good'&&task.stillPracticing?' · noch festigen':'')),el('p','tp-note','Zuletzt bearbeitet: '+date(task.lastAttemptAt)+' · Bisher „Noch üben“: '+count(task.lapses)+' · Bearbeitungen: '+count(task.attempts)));list.append(article);
      }const remaining=Math.max(0,entries.length-shown),next=Math.min(20,remaining);more.hidden=remaining===0;more.textContent=next===1?'Eine weitere Aufgabe anzeigen':'Weitere '+next+' Aufgaben anzeigen';}
      details.append(list,more);draw();return details;
    }
    section.append(group(current,'Zuletzt noch üben',false));if(improved.length)section.append(group(improved,'Inzwischen verbessert',false));return section;
  }
  const reviewKinds=[['grammarTopics','Grammatikthemen'],['itFormats','IT-Formate'],['itTasks','Einzelne IT-Aufgaben']];
  function distinctStudents(rows){const seen=new Set();return(Array.isArray(rows)?rows:[]).filter(s=>{const key=String(s?.id||s?.name||'');if(!key||seen.has(key))return false;seen.add(key);return true;}).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'de-AT'));}
  function affected(row){const students=distinctStudents(row?.students);return students.length||count(row?.affectedCount);}
  function sortedNeeds(rows){return(Array.isArray(rows)?rows:[]).slice().sort((a,b)=>affected(b)-affected(a)||(affected(b)/Math.max(1,count(b.attemptedCount)))-(affected(a)/Math.max(1,count(a.attemptedCount)))||count(b.lastAt)-count(a.lastAt)||String(a.title||a.id||'').localeCompare(String(b.title||b.id||''),'de-AT'));}
  function needsRatio(row){const attempted=count(row.attemptedCount);return affected(row)+' von '+attempted+(attempted===1?' Person':' Lernenden');}
  function currentTeacherGuard(){return{id:owner,epoch};}
  function reviewTaskCard(task){
    const article=el('article','tp-review-task');article.append(el('h5','',task.title||'Aufgabe'));
    if(task.textTitle&&!String(task.title||'').includes(task.textTitle))article.append(el('p','tp-help-text-title',task.textTitle));
    if(task.prompt&&!String(task.title||'').endsWith(task.prompt))article.append(el('p','tp-help-prompt',task.prompt));
    if(task.latin){article.append(el('p','tp-help-latin-label',task.latinExcerpt?'Textanfang:':'Lateinische Angabe:'),el('p','tp-help-latin',task.latin));}
    const assessment=task.assessment==='self'?'Selbst mit „Noch üben“ eingeschätzt':task.assessment==='automatic'?'Zuletzt nicht richtig gelöst':'Zuletzt als „Noch üben“ gespeichert';
    article.append(el('p','tp-note',assessment+' · '+needsRatio(task)));
    const names=distinctStudents(task.students);if(names.length)article.append(el('p','tp-review-task-names','Aktuell noch üben: '+names.map(s=>s.name||'Lernkonto').join(', ')));
    return article;
  }
  function renderCommon(){
    const host=section?.querySelector('.tp-common');if(!host||!owner||!teacher())return;host.replaceChildren();const guard={...currentTeacherGuard(),common:++commonEpoch},report=snapshot?.reviewNeeds,kind=reviewKind;const isCurrent=()=>current(guard)&&guard.common===commonEpoch;
    host.append(el('h3','','Gemeinsam wiederholen'),el('p','tp-note','Gezählt werden unterschiedliche aktive Lernkonten mit zuletzt „Noch üben“. Die zweite Zahl umfasst nur Lernende, die das Thema, Format oder die Aufgabe bereits bearbeitet haben. Auch Selbsteinschätzungen sind enthalten.'));
    if(count(report?.unassignedTaskCount))host.append(el('p','tp-note tp-review-legacy','Ältere Aufgaben ohne eindeutige Zuordnung zu einem Thema oder IT-Format findest du in der Einzelansicht der Lernkonten.'));
    const tools=el('div','tp-review-controls'),kindLabel=el('label','','Bereich'),kindSelect=el('select');kindSelect.id='tp-review-kind';kindSelect.setAttribute('aria-label','Bereich für gemeinsame Wiederholung');
    for(const[key,title]of reviewKinds){const option=el('option','',title);option.value=key;kindSelect.append(option);}kindSelect.value=reviewKind;kindLabel.append(kindSelect);
    const minimumLabel=el('label','','Mindestens betroffen'),minimumSelect=el('select');minimumSelect.id='tp-review-minimum';minimumSelect.setAttribute('aria-label','Mindestzahl betroffener Lernender');
    for(const n of [2,3,5,1]){const option=el('option','',n===1?'1 Person':n+' Lernende');option.value=String(n);minimumSelect.append(option);}minimumSelect.value=String(reviewMinimum);minimumLabel.append(minimumSelect);tools.append(kindLabel,minimumLabel);host.append(tools);
    kindSelect.onchange=()=>{if(!isCurrent())return;reviewKind=reviewKinds.some(([key])=>key===kindSelect.value)?kindSelect.value:'grammarTopics';reviewShown=8;renderCommon();};minimumSelect.onchange=()=>{if(!isCurrent())return;const value=Number(minimumSelect.value);reviewMinimum=[1,2,3,5].includes(value)?value:2;reviewShown=8;renderCommon();};
    const rows=sortedNeeds(report?.[kind]).filter(row=>affected(row)>=reviewMinimum),status=el('p','tp-note tp-review-count');status.setAttribute('aria-live','polite');
    if(!snapshot&&loading)status.textContent='Gemeinsame Wiederholung wird geladen …';else status.textContent=rows.length+(kind==='grammarTopics'?(rows.length===1?' Grammatikthema':' Grammatikthemen'):kind==='itFormats'?(rows.length===1?' IT-Format':' IT-Formate'):(rows.length===1?' IT-Aufgabe':' IT-Aufgaben'))+' mit mindestens '+reviewMinimum+(reviewMinimum===1?' betroffener Person':' betroffenen Lernenden');host.append(status);
    if(!rows.length){host.append(el('p','tp-review-empty','Noch keine gemeinsamen Schwierigkeiten in den gespeicherten Bewertungen'+(reviewMinimum>2?' für diese Mindestzahl.':'.')));return;}
    const list=el('div','tp-review-list');host.append(list);let appended=0;
    function makeRow(row){
      const details=el('details','tp-review-row'),summary=el('summary','tp-review-summary'),title=el('span','tp-review-label',row.title||'Wiederholungsthema'),ratio=el('span','tp-review-ratio',needsRatio(row));summary.append(title,ratio);details.append(summary);let built=false;
      details.ontoggle=()=>{if(!details.open||built||!isCurrent())return;built=true;const body=el('div','tp-review-body');
        body.append(el('p','tp-note',needsRatio(row)+' haben mindestens eine zugehörige Aufgabe zuletzt als „Noch üben“ gespeichert. Mehrere Fehlversuche derselben Person zählen hier einmal.'));
        const students=distinctStudents(row.students),names=el('ul','tp-review-names');for(const student of students)names.append(el('li','',String(student.name||'Lernkonto')+(count(student.taskCount)>1?' · '+count(student.taskCount)+' Aufgaben':'')));if(students.length){body.append(el('h4','','Betroffene Lernende'),names);}
        if(kind==='itTasks')body.append(reviewTaskCard(row));
        else{
          const tasks=sortedNeeds(row.tasks);body.append(el('h4','','Konkrete Aufgaben'));
          if(!tasks.length)body.append(el('p','tp-note','Für diese Gruppe sind noch keine konkreten Aufgabenangaben verfügbar.'));
          else{const taskList=el('div','tp-review-examples');let taskShown=0;const moreTasks=button('',()=>{if(!isCurrent())return;addTasks(taskShown+3);},'text-button tp-review-more');
            function addTasks(until){for(const task of tasks.slice(taskShown,until))taskList.append(reviewTaskCard(task));taskShown=Math.min(until,tasks.length);moreTasks.hidden=taskShown>=tasks.length;const remaining=Math.min(3,tasks.length-taskShown);moreTasks.textContent=(remaining===1?'Weitere Aufgabe':'Weitere '+remaining+' Aufgaben')+' anzeigen';}
            addTasks(3);body.append(taskList,moreTasks);
          }
        }
        if(row.lastAt)body.append(el('p','tp-note','Letzte zugehörige Bewertung: '+date(row.lastAt)));details.append(body);
      };return details;
    }
    const more=button('',()=>{if(!isCurrent())return;reviewShown+=8;addRows();},'button secondary tp-review-more');
    function addRows(){for(const row of rows.slice(appended,reviewShown))list.append(makeRow(row));appended=Math.min(reviewShown,rows.length);more.hidden=appended>=rows.length;const remaining=Math.min(8,rows.length-appended);more.textContent=(remaining===1?'Weiteres '+(kind==='grammarTopics'?'Thema':kind==='itFormats'?'Format':''):'Weitere '+remaining+(kind==='grammarTopics'?' Themen':kind==='itFormats'?' Formate':' Aufgaben'))+' anzeigen';if(remaining===1&&kind==='itTasks')more.textContent='Weitere Aufgabe anzeigen';}
    addRows();host.append(more);
  }
  function openedContents(views){
    const section=el('section','tp-opened');section.append(el('h3','','Geöffnete Inhalte'),el('p','tp-note','Aufrufe werden seit diesem Update erfasst. Offline-Aufrufe werden nach der nächsten Verbindung erfasst. Öffnen bedeutet nicht, dass der Inhalt vollständig gelesen wurde. Bearbeitet und zuletzt richtig beziehen sich auf die zugehörigen Übungen.'));
    for(const[key,title]of [['grammar','Grammatik und Konstruktionen'],['it','IT-Training']]){
      const entries=Array.isArray(views?.[key])?views[key]:[],details=el('details','tp-opened-group');details.append(el('summary','',title+' · '+entries.length+(entries.length===1?' Inhalt geöffnet':' Inhalte geöffnet')));
      if(!entries.length){details.append(el('p','tp-note','Noch keine Aufrufe erfasst.'));section.append(details);continue;}
      const table=el('table','tp-opened-table'),head=el('thead'),row=el('tr');for(const label of ['Inhalt','Aufrufe','Zuletzt erfasst','Bearbeitet','Zuletzt richtig']){const th=cell('th',label);th.scope='col';row.append(th);}head.append(row);table.append(head);
      const body=el('tbody');for(const entry of entries.slice(0,50)){const row=el('tr');for(const[label,value]of [['Inhalt',entry.title],['Aufrufe',String(count(entry.opens))],['Zuletzt erfasst',date(entry.lastOpenedAt)],['Bearbeitet',String(count(entry.worked))],['Zuletzt richtig',String(count(entry.correct))]]){const c=cell(label==='Inhalt'?'th':'td',value,label);if(label==='Inhalt')c.scope='row';row.append(c);}body.append(row);}table.append(body);details.append(table);if(entries.length>50)details.append(el('p','tp-note','Die 50 zuletzt geöffneten Inhalte werden angezeigt.'));section.append(details);
    }return section;
  }
  function detail(s,index){
    const wrap=el('div','tp-detail');wrap.id='tp-detail-'+index;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Lernfortschritt von '+displayName(s));const beats=el('section','tp-beats-detail');beats.append(el('h3','','Beats'),beatsSummary(s));wrap.append(beats,needsHelp(s.helpNeeded));
    const books=el('div','tp-books');
    for(const b of s.books||[]){const article=el('section','tp-book'),head=el('div','tp-book-heading');head.append(el('h3','',b.book),el('span','tp-percent',Math.round(Math.min(100,count(b.percent)))+' % bearbeitet'));article.append(head);
      const progress=el('progress');progress.max=100;progress.value=Math.min(100,count(b.percent));progress.setAttribute('aria-label',b.book+': '+Math.round(count(b.percent))+' Prozent bearbeitet');article.append(progress,metrics(b,true));
      if(b.lessons?.length)article.append(lessonTable(b));else article.append(el('p','tp-note','Keine Lektionen vorhanden.'));books.append(article);
    }
    wrap.append(books);const extra=el('div','tp-extra');for(const[key,label]of [['grammar','Grammatik'],['reading','Übersetzungsübungen'],['culture','Kulturkunde'],['games','Lateinspiele'],['it','IT-Training']]){const box=el('section','tp-activity');box.append(el('h3','',label),metrics(s[key],true));extra.append(box);}wrap.append(extra,openedContents(s.views));return wrap;
  }
  function renderRows(){
    const host=section?.querySelector('.tp-results');if(!host)return;host.replaceChildren();if(!snapshot)return;
    const students=(snapshot.students||[]).filter(s=>[displayName(s),s.username,s.className,s.grade?String(s.grade)+'. Klasse':''].join(' ').toLocaleLowerCase('de-AT').includes(query.toLocaleLowerCase('de-AT')));
    const summary=el('p','tp-result-count',students.length+(students.length===1?' Lernkonto':' Lernkonten'));host.append(summary);
    if(!students.length){host.append(el('p','tp-note',query?'Kein passender Name gefunden.':'Noch keine Lernkonten vorhanden.'));return;}
    const groups=window.DiscoClassGroups?.group(students)||[{grade:null,title:'Ohne Klassenzuordnung',students,classes:[{title:'Nicht zugeordnet',students}]}];
    let index=0;
    for(const grade of groups){
      const gradeSection=el('section','tp-grade-group');gradeSection.dataset.grade=String(grade.grade||'unassigned');
      gradeSection.append(el('h3','tp-grade-heading',grade.title+' · '+grade.students.length+(grade.students.length===1?' Lernkonto':' Lernkonten')));
      for(const cls of grade.classes){
        const classSection=el('section','tp-class-group');classSection.append(el('h4','tp-class-heading',cls.title+' · '+cls.students.length+(cls.students.length===1?' Lernkonto':' Lernkonten')));
        const table=el('table','tp-overview');const caption=el('caption','tp-visually-hidden','Lernfortschritt · '+grade.title+' · '+cls.title);table.append(caption);const thead=el('thead'),heading=el('tr');
        for(const label of ['Name','Beats','Bearbeitet','Zuletzt gewusst','Fällig','Noch üben','Letzte Lernaktivität','Letzte Anmeldung']){const th=cell('th',label);th.scope='col';heading.append(th);}thead.append(heading);table.append(thead);const tbody=el('tbody');
        for(const s of cls.students){
          const studentIndex=index++,row=el('tr','tp-student'),nameCell=el('th','tp-name-cell');nameCell.scope='row';
          const toggle=button(displayName(s),()=>{if(expanded.has(s.id))expanded.delete(s.id);else expanded.add(s.id);renderRows();section.querySelector('[data-student-index="'+studentIndex+'"]')?.focus();},'tp-name-button');
          toggle.dataset.studentIndex=String(studentIndex);toggle.setAttribute('aria-expanded',String(expanded.has(s.id)));toggle.setAttribute('aria-controls','tp-detail-'+studentIndex);nameCell.append(toggle);
          toggle.setAttribute('aria-label',displayName(s));
          const meta=el('span','tp-username',s.username||'');nameCell.append(meta);if(s.disabled)nameCell.append(el('span','tp-disabled','Zugang gesperrt'));row.append(nameCell);
          const beats=cell('td',undefined,'Beats');beats.className='tp-beats-cell';beats.append(beatsSummary(s));row.append(beats);
          for(const[key,label]of [['seen','Bearbeitet'],['known','Zuletzt gewusst'],['due','Fällig'],['difficult','Noch üben']])row.append(cell('td',String(total(s,key)),label));
          row.append(cell('td',date(s.lastLearningAt),'Letzte Lernaktivität'),cell('td',date(s.lastLoginAt),'Letzte Anmeldung'));row.addEventListener('click',e=>{if(!e.target.closest('button'))toggle.click();});tbody.append(row);
          const detailRow=el('tr','tp-detail-row');detailRow.hidden=!expanded.has(s.id);const td=el('td');td.colSpan=heading.children.length;if(expanded.has(s.id))td.append(detail(s,studentIndex));else{const target=el('div');target.id='tp-detail-'+studentIndex;td.append(target);}detailRow.append(td);tbody.append(detailRow);
        }
        table.append(tbody);classSection.append(table);gradeSection.append(classSection);
      }
      host.append(gradeSection);
    }
  }

  function render(){
    if(!mount())return;section.hidden=!owner;if(!owner){section.replaceChildren();return;}
    if(!section.querySelector('#tp-title')){
      const heading=el('div','tp-heading'),titles=el('div');titles.append(el('p','tp-kicker','LERNSTAND'),el('h2','','Lernfortschritt'));titles.lastChild.id='tp-title';const reload=button('Aktualisieren',()=>refresh());reload.id='tp-refresh';heading.append(titles,reload);section.append(heading);
      section.append(el('section','tp-common'));
      section.append(el('p','tp-note','Klicke auf einen Namen, um bearbeitete Übungen und geöffnete Grammatik- und IT-Inhalte anzusehen.'));
      section.append(el('p','tp-note tp-beats-note','Gesammelte Beats bleiben auch nach dem Ausgeben in der Gesamtzahl. Verfügbar ist das aktuelle Guthaben. „—“ bedeutet: keine Daten verfügbar.'));
      const search=el('div','tp-search'),label=el('label','','Name suchen'),input=el('input');input.type='search';input.id='tp-search';input.autocomplete='off';input.placeholder='Name, Benutzername oder Klasse';label.htmlFor=input.id;input.value=query;input.addEventListener('input',()=>{query=input.value;renderRows();});search.append(label,input);section.append(search,el('div','tp-results'));
      const status=el('p','tp-status');status.id='tp-status';status.setAttribute('role','status');section.append(status);
    }
    const reload=section.querySelector('#tp-refresh');reload.disabled=loading;
    section.querySelector('#tp-status').textContent=error||(loading?'Lernfortschritt wird geladen …':snapshot?.generatedAt?'Stand: '+date(snapshot.generatedAt):'');
    section.setAttribute('aria-busy',String(loading));renderCommon();renderRows();
  }
  async function refresh(){
    if(!account()){render();return null;}if(flight)return flight;
    const guard={id:owner,epoch,revision:classRevision};loading=true;error='';render();
    const request=(async()=>{
      await Promise.resolve();
      try{const response=await cloud().api('/api/teacher/progress');if(!current(guard)||guard.revision!==classRevision)return null;snapshot={students:Array.isArray(response.students)?response.students:[],generatedAt:response.generatedAt,reviewNeeds:response.reviewNeeds&&typeof response.reviewNeeds==='object'?response.reviewNeeds:null};error='';return snapshot;}
      catch(e){if(current(guard)&&guard.revision===classRevision){if(e.status===403){snapshot=null;error='Diese Übersicht ist nur für die Lehrkraft verfügbar.';}else error='Der Lernfortschritt konnte gerade nicht geladen werden. Bitte versuche es erneut.';}return null;}
      finally{if(current(guard)&&flight===request){loading=false;flight=null;if(refreshQueued){refreshQueued=false;void refresh();}else render();}}
    })();flight=request;return request;
  }
  window.DiscoTeacherProgress={refresh,reset};
  window.addEventListener('disco:view',e=>{account();if(e.detail==='teacher')refresh();else if(!owner)render();});
  window.addEventListener('disco:login',()=>{account();render();if(document.body.dataset.view==='teacher')refresh();});
  window.addEventListener('disco:logout',reset);
  window.addEventListener('disco:classes-updated',()=>{if(!teacher())return;classRevision++;if(flight)refreshQueued=true;else void refresh();});
  const start=()=>{mount();account();render();if(owner&&document.body.dataset.view==='teacher')refresh();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
