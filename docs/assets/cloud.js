(()=>{'use strict';const $=id=>document.getElementById(id),APP=window.Disco,P=window.LatinPlan,C=window.DiscoClub,AUTH_KEY='disco:auth:v1';let setupKey='',auth=null,timer,syncing=false,dirty=false,lastCredentials=null,loading=false;
const apiBase=()=>{const c=window.DISCO_CONFIG||{};return location.hostname==='127.0.0.1'||location.hostname==='localhost'?c.localQuizApi:c.quizApi;};
async function request(path,{method='GET',data,authenticated=true}={}){const base=apiBase();if(!base)throw Error('Der Disco-Server ist noch nicht eingerichtet.');const headers={'Content-Type':'application/json'};if(authenticated&&auth?.token)headers.Authorization='Bearer '+auth.token;let r;try{r=await fetch(base+path,{method,headers,signal:AbortSignal.timeout(15000),...(data===undefined?{}:{body:JSON.stringify(data)})});}catch{throw Error('Der Server ist gerade nicht erreichbar. Bitte prüfe die Internetverbindung.');}let result;try{result=await r.json();}catch{throw Error('Der Server hat keine gültige Antwort geliefert.');}if(!r.ok){const e=Error(result.error||'Die Anfrage ist fehlgeschlagen.');e.status=r.status;throw e;}return result;}
const openRecent=new Map();let viewFlight=null;
function viewQueue(owner){try{const list=JSON.parse(localStorage.getItem('disco:opened:v1:'+owner)||'[]');return Array.isArray(list)?[...new Set(list.filter(id=>typeof id==='string'&&id.length<=200))].slice(-500):[];}catch{return[];}}
function saveViewQueue(owner,list){try{localStorage.setItem('disco:opened:v1:'+owner,JSON.stringify(list));}catch{}}
async function flushViews(){
 if(viewFlight||!auth?.user||!navigator.onLine)return;const owner=auth.user.id;
 let failed=false;const flight=(async()=>{await Promise.resolve();for(let sent=0;sent<50&&auth?.user?.id===owner&&navigator.onLine;sent++){
  const list=viewQueue(owner);if(!list.length)break;const id=list[0];
  try{await request('/api/me/learning-activity',{method:'POST',data:{id}});saveViewQueue(owner,viewQueue(owner).filter(item=>item!==id));if(auth?.user?.id!==owner)return;}
  catch(error){if(auth?.user?.id===owner&&error.status===400)saveViewQueue(owner,viewQueue(owner).filter(item=>item!==id));else{failed=true;break;}}
 }})();viewFlight=flight;try{await flight;}finally{if(viewFlight===flight)viewFlight=null;if(auth?.user&&navigator.onLine&&viewQueue(auth.user.id).length&&(!failed||auth.user.id!==owner))setTimeout(()=>void flushViews(),0);}
}
function trackOpen(id){
 if(!auth?.user||!['student','teacher'].includes(auth.user.role)||typeof id!=='string'||id.length>200)return;
 const owner=auth.user.id,key=owner+':'+id,now=Date.now();if(now-(openRecent.get(key)||0)<30000)return;openRecent.set(key,now);
 if(openRecent.size>1000)openRecent.delete(openRecent.keys().next().value);
 const list=viewQueue(owner);if(!list.includes(id))saveViewQueue(owner,[...list,id].slice(-500));void flushViews();
}
function saveAuth(){try{if(auth)localStorage.setItem(AUTH_KEY,JSON.stringify(auth));else localStorage.removeItem(AUTH_KEY);}catch{}}
async function media(path,{signal}={}){if(!auth?.token)throw Error('Bitte melde dich an.');const response=await fetch(apiBase()+path,{headers:{Authorization:'Bearer '+auth.token},signal});if(!response.ok){const e=Error(response.status===401?'Bitte melde dich erneut an.':'Die Buchaufnahme konnte nicht geladen werden.');e.status=response.status;throw e;}if(!response.headers.get('Content-Type')?.startsWith('audio/'))throw Error('Der Server hat keine gültige Tondatei geliefert.');return response.blob();}
function setMessage(text){$('login-message').textContent=text;}
function updateIdentity(){const user=auth?.user,teacher=user?.role==='teacher',nav=$('teacher-nav'),view=$('teacher-view');$('private-app').hidden=!user;$('login-screen').hidden=!!user;nav.hidden=!teacher;nav.disabled=!teacher;nav.setAttribute('aria-hidden',String(!teacher));view.inert=!teacher;if(teacher)view.removeAttribute('aria-hidden');else{view.hidden=true;view.setAttribute('aria-hidden','true');$('teacher-users').replaceChildren();if(document.body.dataset.view==='teacher')APP.showView('home',false);}$('account-name').textContent=user?user.firstName+' '+user.lastName:'';}
function renderAccount(){if(!auth?.user)return;$('account-username').value=auth.user.username;$('account-credential-info').textContent=auth.user.passwordSet?'Du meldest dich mit deinem persönlichen Passwort an.':'Hier kannst du deinen Zugangscode durch ein eigenes Passwort ersetzen.';}
function applyServer(data,merge=false,preservePreferences=false){Cloud.applying=true;try{APP.applyState(data.state||data,merge,preservePreferences);}finally{Cloud.applying=false;}window.dispatchEvent(new Event('disco:server-state'));}
async function sync(){if(syncing||!dirty||!auth?.token||loading)return;if(!navigator.onLine){$('saved-indicator').textContent='Offline · lokal gespeichert';return;}syncing=true;dirty=false;$('saved-indicator').textContent='Wird gespeichert …';const ownerId=auth.user.id,snapshot=structuredClone(APP.getFullState());try{const d=await request('/api/me/state',{method:'POST',data:snapshot});if(auth?.user?.id!==ownerId)return;applyServer(d,dirty,dirty);$('saved-indicator').textContent=dirty?'Speichern ausstehend':'Gespeichert';if(d.rejected?.length)APP.toast('Ein Extra konnte nicht freigeschaltet werden: Die Beats reichen im Konto noch nicht aus.');}catch(e){dirty=true;$('saved-indicator').textContent='Lokal · Speichern ausstehend';if([401,403].includes(e.status)){APP.toast(e.message,true);await logout(false);}}finally{syncing=false;if(dirty&&auth&&navigator.onLine){clearTimeout(timer);timer=setTimeout(sync,8000);}}}
function schedule(){if(!auth||Cloud.applying)return;dirty=true;clearTimeout(timer);timer=setTimeout(sync,400);$('saved-indicator').textContent=navigator.onLine?'Speichern ausstehend':'Offline · lokal gespeichert';}
function credentials(d){lastCredentials={name:d.user.firstName+' '+d.user.lastName,username:d.user.username,accessCode:d.accessCode};$('credentials-name').textContent=lastCredentials.name;$('credentials-username').textContent=d.user.username;$('credentials-code').textContent=d.accessCode;$('credentials-dialog').showModal();}
async function loginSession(d){auth={token:d.token,expires:d.expires,user:d.user};saveAuth();loading=true;Cloud.applying=true;let cached;try{cached=JSON.parse(localStorage.getItem('disco:account:'+auth.user.id)||'null');}catch{};APP.loadAccount(auth.user,cached);Cloud.applying=false;updateIdentity();try{const remote=await request('/api/me/state');applyServer(remote,true,!!cached&&(cached.updated||0)>(remote.state?.updated||0));dirty=!!cached;}catch(e){if([401,403].includes(e.status))throw e;dirty=true;APP.toast('Du kannst mit dem lokalen Lernstand weiterlernen. Dein Fortschritt wird später gespeichert.');}finally{loading=false;}if(dirty)sync();window.dispatchEvent(new CustomEvent('disco:login',{detail:auth.user}));void flushViews();}
async function logout(flush=true){clearTimeout(timer);if(flush&&dirty&&navigator.onLine)await sync();try{if(auth)await request('/api/logout',{method:'POST',data:{}});}catch{};auth=null;saveAuth();dirty=false;APP.clearAccount();$('teacher-users').replaceChildren();updateIdentity();window.dispatchEvent(new Event('disco:logout'));}
function teacherElement(tag,cls='',text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function teacherCount(number){return number+(number===1?' Lernkonto':' Lernkonten');}
let teacherUsersRender=0;
async function renderUsers(){
  if(auth?.user?.role!=='teacher')return;
  const ownerId=auth.user.id,ownerToken=auth.token,renderId=++teacherUsersRender,host=$('teacher-users'),sameAccount=()=>auth?.user?.id===ownerId&&auth?.token===ownerToken&&auth?.user?.role==='teacher',active=()=>sameAccount()&&renderId===teacherUsersRender;
  host.textContent='Konten werden geladen …';
  try{
    const d=await request('/api/users');if(!active())return;
    host.replaceChildren();
    const users=(d.users||[]).filter(u=>u.role!=='teacher');
    const importBox=teacherElement('details','teacher-class-import'),summary=teacherElement('summary','','Klassenzuordnung importieren');
    const fileLabel=teacherElement('label','field-label','Private Zuordnungsdatei (JSON)'),file=teacherElement('input');
    file.id='teacher-class-file';file.type='file';file.accept='.json,application/json';fileLabel.htmlFor=file.id;
    const hint=teacherElement('p','field-help','Die Datei enthält Konto-IDs oder Benutzernamen und Klassen, keine Zugangscodes. Vor dem Speichern siehst du die Zuordnungen.'),status=teacherElement('p','field-help'),preview=teacherElement('ul','teacher-import-preview'),apply=teacherElement('button','button secondary','Zuordnungen speichern');
    status.setAttribute('role','status');apply.type='button';apply.disabled=true;
    let assignments=[];
    file.onchange=async()=>{
      assignments=[];apply.disabled=true;preview.replaceChildren();status.textContent='';
      const chosen=file.files?.[0];if(!chosen)return;
      try{
        if(chosen.size>100000)throw Error('Diese Zuordnungsdatei ist zu groß.');
        const parsed=window.DiscoClassGroups.parseAssignments(JSON.parse(await chosen.text()),users);if(!active()||file.files?.[0]!==chosen)return;
        const byId=new Map(users.map(u=>[u.id,u]));
        for(const entry of parsed){if(!byId.has(entry.id))throw Error('Mindestens eine Konto-ID gehört nicht zu dieser Lernkontenliste.');}
        assignments=parsed;
        for(const entry of parsed){const u=byId.get(entry.id);preview.append(teacherElement('li','',u.firstName+' '+u.lastName+' → '+(entry.className||'ohne Zuordnung')));}
        status.textContent=teacherCount(parsed.length)+' für die Zuordnung geprüft.';apply.disabled=false;
      }catch(error){if(active())status.textContent=error instanceof SyntaxError?'Die Datei enthält kein gültiges JSON.':error.message;}
    };
    apply.onclick=async()=>{
      if(!active()||!assignments.length)return;apply.disabled=true;file.disabled=true;status.textContent='Klassenzuordnungen werden gespeichert …';
      try{const result=await request('/api/users/classes',{method:'POST',data:{assignments}});if(!active())return;APP.toast(teacherCount(result.updated)+' neu zugeordnet.');await renderUsers();window.dispatchEvent(new Event('disco:classes-updated'));}
      catch(error){if(active()){status.textContent=error.message;apply.disabled=false;file.disabled=false;}}
    };
    importBox.append(summary,hint,fileLabel,file,status,preview,apply);host.append(importBox);
    if(!users.length){host.append(teacherElement('p','field-help','Noch keine Lernkonten angelegt.'));return;}
    for(const grade of window.DiscoClassGroups.group(users)){
      const group=teacherElement('section','teacher-grade-group');group.dataset.grade=String(grade.grade||'unassigned');
      group.append(teacherElement('h3','teacher-grade-heading',grade.title+' · '+teacherCount(grade.students.length)));
      for(const cls of grade.classes){
        const subgroup=teacherElement('section','teacher-class-group');subgroup.append(teacherElement('h4','teacher-class-heading',cls.title+' · '+teacherCount(cls.students.length)));
        for(const u of cls.students){
          const row=teacherElement('div','teacher-user');row.dataset.userId=u.id;
          const info=teacherElement('div'),name=teacherElement('strong','',u.firstName+' '+u.lastName),username=teacherElement('small','',u.username+' · '+(u.disabled?'Gesperrt':'Aktiv'));
          info.append(name,username);
          const tools=teacherElement('div','teacher-user-tools'),classForm=teacherElement('form','teacher-class-form'),label=teacherElement('label','','Klasse'),input=teacherElement('input'),save=teacherElement('button','button secondary','Speichern'),classStatus=teacherElement('span','field-help');
          input.id='teacher-class-'+u.id;label.htmlFor=input.id;input.value=window.DiscoClassGroups.classOf(u)||'';input.maxLength=3;input.pattern='[5-8][A-Za-z]?';input.placeholder='z. B. 5D';input.setAttribute('aria-label','Klasse von '+u.firstName+' '+u.lastName);classStatus.setAttribute('role','status');save.type='submit';
          classForm.append(label,input,save,classStatus);
          classForm.onsubmit=async event=>{
            event.preventDefault();if(!active())return;
            const className=window.DiscoClassGroups.normalize(input.value);
            if(input.value.trim()&&!className){classStatus.textContent='Bitte 5–8, optional mit Klassenbuchstaben, angeben.';return;}
            save.disabled=true;classStatus.textContent='Wird gespeichert …';
            try{await request('/api/users/classes',{method:'POST',data:{assignments:[{id:u.id,className}]}});if(!active())return;await renderUsers();window.dispatchEvent(new Event('disco:classes-updated'));APP.toast('Klasse gespeichert.');}
            catch(error){if(active()){classStatus.textContent=error.message;save.disabled=false;}}
          };
          tools.append(classForm);
          const reset=teacherElement('button','button secondary','Neuen Code vergeben');reset.type='button';reset.onclick=async()=>{if(!active())return;reset.disabled=true;try{const result=await request('/api/users/reset-code',{method:'POST',data:{id:u.id}});if(sameAccount())credentials(result);}catch(e){if(sameAccount())APP.toast(e.message,true);}finally{if(sameAccount())reset.disabled=false;}};
          const block=teacherElement('button','button secondary',u.disabled?'Zugang freigeben':'Zugang sperren');block.type='button';block.onclick=async()=>{if(!active())return;try{await request('/api/users/disable',{method:'POST',data:{id:u.id,disabled:!u.disabled}});if(active())renderUsers();}catch(e){if(active())APP.toast(e.message,true);}};
          tools.append(reset,block);row.append(info,tools);subgroup.append(row);
        }
        group.append(subgroup);
      }
      host.append(group);
    }
  }catch(e){if(active())host.textContent=e.message;}
}
const Cloud=window.DiscoCloud={trackOpen,flushViews,async completeWelcomeTour(){if(!auth?.user)throw Error('Bitte melde dich an.');const ownerId=auth.user.id;const d=await request('/api/me/welcome-tour',{method:'POST',data:{version:1}});if(auth?.user?.id===ownerId){auth.user=d.user;saveAuth();}return d;},applying:false,get user(){return auth?.user||null;},get token(){return auth?.token||null;},api:request,media,base:apiBase,sync,applyServer,renderUsers,renderAccount,async resetBook(book){if(!navigator.onLine)throw Error('Dafür wird eine Internetverbindung benötigt.');const d=await request('/api/me/reset-book',{method:'POST',data:{book}});applyServer(d);},async refresh(){if(auth){const uid=auth.user.id,revision=APP.getFullState().updated;const d=await request('/api/me/state');if(auth?.user?.id===uid)applyServer(d,true,dirty||APP.getFullState().updated!==revision);}}};
$('credentials-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button'),message=$('account-message'),newPassword=$('account-new').value;if(newPassword!==$('account-confirm').value){message.textContent='Die beiden neuen Passwörter stimmen nicht überein.';return;}button.disabled=true;message.textContent='Anmeldedaten werden gespeichert …';try{const d=await request('/api/me/credentials',{method:'POST',data:{username:$('account-username').value,currentCredential:$('account-current').value,newPassword}});auth.user=d.user;saveAuth();updateIdentity();e.target.reset();renderAccount();message.textContent='Gespeichert. Du bleibst auf diesem Gerät angemeldet.';}catch(error){message.textContent=error.message;}finally{button.disabled=false;}};
window.addEventListener('disco:save',schedule);window.addEventListener('online',()=>{if(dirty)sync();void flushViews();});window.addEventListener('offline',()=>{$('saved-indicator').textContent='Offline · lokal gespeichert';});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&auth){if(dirty)sync();else Cloud.refresh().catch(()=>{});}});
$('login-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button');button.disabled=true;setMessage('Anmeldung läuft …');try{const d=await request('/api/login',{method:'POST',data:{username:$('login-username').value,accessCode:$('login-code').value},authenticated:false});await loginSession(d);$('login-code').value='';setMessage('');}catch(e){setMessage(e.message);}finally{button.disabled=false;}};
$('setup-toggle').onclick=()=>{$('setup-form').hidden=!$('setup-form').hidden;$('login-form').hidden=!$('setup-form').hidden;};$('setup-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button');button.disabled=true;if(!setupKey){setMessage('Öffne zuerst deine private Einrichtungsdatei und klicke auf „Disco einrichten“.');button.disabled=false;return;}setMessage('Lehrkraftkonto wird angelegt …');try{const d=await request('/api/setup',{method:'POST',data:{firstName:$('setup-first').value,lastName:$('setup-last').value,username:$('setup-username').value,setupToken:setupKey},authenticated:false});await loginSession(d);setupKey='';$('setup-token').value='';history.replaceState(null,'',location.pathname+location.search);credentials(d);setMessage('');}catch(e){setMessage(e.message);}finally{button.disabled=false;}};
$('logout').onclick=()=>logout();$('create-user-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button');button.disabled=true;try{const d=await request('/api/users',{method:'POST',data:{firstName:$('user-first').value,lastName:$('user-last').value,username:$('user-username').value,className:$('user-class').value}});credentials(d);$('create-user-form').reset();await renderUsers();}catch(e){APP.toast(e.message,true);}finally{button.disabled=false;}};
$('credentials-close').onclick=()=>{$('credentials-dialog').close();lastCredentials=null;$('credentials-code').textContent='';};$('credentials-save').onclick=()=>{if(!lastCredentials)return;const text=`Disco – persönlicher Lernzugang\n\n${lastCredentials.name}\nBenutzername: ${lastCredentials.username}\nZugangscode: ${lastCredentials.accessCode}\n\nWebsite: ${location.origin+location.pathname}\n`;const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));link.href=url;link.download='Disco_Zugang_'+lastCredentials.username+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
(async()=>{const setup=new URLSearchParams(location.hash.slice(1)).get('einrichten');if(setup){setupKey=setup;$('setup-token').value=setup;$('setup-token-help').hidden=true;$('setup-ready').hidden=false;$('setup-toggle').hidden=false;$('setup-form').hidden=false;$('login-form').hidden=true;}try{const raw=localStorage.getItem(AUTH_KEY);if(raw){const a=JSON.parse(raw);if(a?.token&&a.expires>Date.now()&&a.user?.id){auth=a;try{if(navigator.onLine){const checked=await request('/api/me');auth.user=checked.user;saveAuth();}await loginSession(auth);}catch(e){auth=null;saveAuth();setMessage('Bitte melde dich erneut an.');}}}}catch{}updateIdentity();if(!auth){try{const d=await request('/api/status',{authenticated:false});$('setup-toggle').hidden=d.initialized;if(d.initialized&&setupKey){setupKey='';$('setup-token').value='';$('setup-form').hidden=true;$('login-form').hidden=false;history.replaceState(null,'',location.pathname+location.search);setMessage('Dein Lehrkraftkonto ist bereits eingerichtet. Melde dich mit deinem persönlichen Zugangscode an.');}}catch(e){setMessage(e.message);}}})();
})();
