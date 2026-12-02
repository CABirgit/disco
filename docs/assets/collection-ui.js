/* Server-owned collection. Keep sealed cards free of figure and rarity markup. */
(() => {
  'use strict';
  if (window.DiscoCollection) return;
  const RARITIES = [{id:'bronze',name:'Bronze'},{id:'silver',name:'Silber'},{id:'gold',name:'Gold'},{id:'holo',name:'Holo'},{id:'mythic',name:'Mythisch'}];
  const $ = id => document.getElementById(id);
  const cloud = () => window.DiscoCloud;
  const userId = () => String(cloud()?.user?.id || '');
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const number = value => Math.max(0, Number(value) || 0);
  let owner = '', epoch = 0, revision = 0, data = null, error = '', loading = false;
  let inFlight = null, mutation = false, wantedRefresh = false, wantedAuto = false;
  let baseline = null, autoPending = false, autoCardId = '', autoTimer = 0, filter = 'all', visibility = 'visible', dialogCard = null, returnFocus = null;
  let section, dialog, oldPanel, returnCardId = '';

  function storageKey(kind, id = owner) { return 'disco:collection:' + kind + ':' + id; }
  function readStorage(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
  function writeStorage(key, value) { try { if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  function valid(stamp) { return owner === stamp.id && epoch === stamp.epoch && userId() === stamp.id; }
  function stamp() { return {id:owner,epoch}; }
  function card(raw) {
    if (!raw || typeof raw.id !== 'string') return null;
    const c = {id:raw.id,createdAt:raw.createdAt || 0,revealedAt:raw.revealedAt || 0,source:raw.source || 'learning'};
    if (c.revealedAt) {
      if (typeof raw.figureId === 'string') c.figureId = raw.figureId;
      if (RARITIES.some(r => r.id === raw.rarity)) c.rarity = raw.rarity;
      c.hidden = raw.hidden === true;
    }
    return c;
  }
  function clean(raw) {
    return {cards:(Array.isArray(raw?.cards) ? raw.cards : []).map(card).filter(Boolean),pendingDraws:number(raw?.pendingDraws),
      progress:{todayReviewed:number(raw?.progress?.todayReviewed),perDraw:Math.max(1,number(raw?.progress?.perDraw) || 20),untilNext:number(raw?.progress?.untilNext),winsPerDraw:Math.max(1,number(raw?.progress?.winsPerDraw)||3),quizWinsTowardNext:number(raw?.progress?.quizWinsTowardNext)},
      collector:raw?.collector || null,
      activeCardId:typeof raw?.activeCardId === 'string' ? raw.activeCardId : null,rarities:RARITIES.map(r => ({...r}))};
  }
  function entitlement(s) { return s.pendingDraws + s.cards.filter(c => c.source !== 'legacy').length; }
  function account() {
    const id = userId();
    if (id === owner) return !!id;
    clearState(); owner = id;
    if (id) {
      const cached = readStorage(storageKey('cache'));
      if (cached) data = clean(cached);
      // A cached response never establishes a fresh entitlement. The first server response does.
    }
    render(); return !!id;
  }
  function accept(raw, allowAuto = false) {
    const next = clean(raw), total = entitlement(next);
    if (allowAuto && baseline !== null && total > baseline) {
      autoPending = true;
      const previousIds=new Set(data?.cards.map(c=>c.id)||[]);
      autoCardId=next.cards.find(c=>!c.revealedAt&&c.source!=='legacy'&&!previousIds.has(c.id))?.id||autoCardId;
    }
    baseline = total; data = next; error = '';
    writeStorage(storageKey('cache'), next); render(); scheduleAuto();
  }
  function clearState() {
    epoch++; revision++; clearTimeout(autoTimer); autoTimer = 0;
    owner = ''; data = null; error = ''; loading = false; inFlight = null; mutation = false;
    wantedRefresh = wantedAuto = autoPending = false; autoCardId = ''; baseline = null; filter = 'all'; visibility = 'visible'; dialogCard = null;
    if (dialog?.open) dialog.close();
    if (dialog) { dialog.replaceChildren(); dialog.remove(); dialog = null; }
    returnFocus = null; returnCardId = '';
  }
  function reset() { clearState(); render(); }
  function el(tag, className = '', text) {
    const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node;
  }
  function button(label, action, className = 'button secondary') {
    const b = el('button', className, label); b.type = 'button'; b.addEventListener('click', action); return b;
  }
  function mount() {
    if (section?.isConnected) return true;
    const content = $('cards-content'); if (!content) return false;
    section = el('section','panel dc-collection'); section.id = 'disco-collection';
    section.setAttribute('aria-labelledby','dc-title');
    oldPanel = $('collection-grid')?.closest('section');
    if(oldPanel)oldPanel.hidden=true;content.append(section);
    return true;
  }
  function name(c) { return window.DiscoClub?.FIGURES?.find(f => f.id === c.figureId)?.name || 'Sammelfigur'; }
  function rarity(c) { return RARITIES.find(r => r.id === c.rarity)?.name || ''; }
  function art(c) {
    const C = window.DiscoClub;
    if (!c.revealedAt || !c.figureId) return null;
    const wrap = el('div','dc-card-art');
    const figure=window.DiscoWardrobeData?.figures.find(f=>f.id===c.figureId),src=figure&&window.DiscoWardrobeData.images[figure.baseAsset];
    if(src){
      const image=el('img');image.src=src;image.alt='';image.loading='eager';image.decoding='async';
      image.onerror=()=>{image.hidden=true;if(wrap.dataset.imageError)return;wrap.dataset.imageError='true';const retry=button('Bild erneut laden',event=>{event.stopPropagation();image.hidden=false;image.src=src+(src.includes('?')?'&':'?')+'retry='+Date.now();delete wrap.dataset.imageError;retry.remove();},'text-button');const holder=wrap.closest('.dc-card-button')?.parentElement;if(holder)holder.append(retry);};
      wrap.append(image);
    }else if(C?.RELEASED_FIGURES?.has(c.figureId))wrap.innerHTML=C.avatarSvg({...C.defaultAvatar(),figure:c.figureId},{full:true});
    else return null;
    // The card itself owns the accessible action; prevent the avatar's document click handler opening two dialogs.
    wrap.setAttribute('aria-hidden','true'); for (const n of wrap.querySelectorAll('[tabindex]')) n.removeAttribute('tabindex');
    return wrap;
  }
  function openFigure(c) {
    if(c.revealedAt&&window.DiscoBattles){window.DiscoBattles.showCard(c);return;}
    if (c.revealedAt && window.DiscoClub?.RELEASED_FIGURES?.has(c.figureId))
      window.DiscoAvatarArt?.open({...window.DiscoClub.defaultAvatar(),figure:c.figureId},name(c),{cardRarity:c.rarity||'bronze'});
  }
  function makeCard(c, copies = 1, cards = [c]) {
    const tile = el('article','dc-tile ' + (c.revealedAt ? 'dc-rarity-' + (c.rarity || 'bronze') : 'dc-sealed'));
    const b = button(c.revealedAt ? name(c) + ' ganz ansehen' : 'Verdeckte Karte aufdecken',e => {
      e.stopPropagation(); if (c.revealedAt) openFigure(c); else openCard(c);
    },'dc-card-button');
    b.setAttribute('aria-label',b.textContent);b.textContent='';
    b.dataset.cardId = c.id;
    if (c.revealedAt) {
      const image = art(c); if (image) b.append(image); else b.append(el('span','dc-art-unavailable','Figurenansicht wird vorbereitet.'));
      b.append(el('strong','dc-card-name',name(c)),el('span','dc-rarity-label',rarity(c)));
    } else {
      b.append(el('span','dc-seal','d'),el('strong','dc-card-name','Verdeckte Karte'),el('span','dc-card-hint','Antippen zum Aufdecken'));
    }
    tile.append(b);
    if (copies > 1) tile.append(el('span','dc-copies','×' + copies));
    if (c.revealedAt) {
      const active = data?.activeCardId === c.id;
      const equipButton = button(active ? 'Deine Profilkarte' : 'Als Profilkarte',() => equip(c),'dc-equip');
      equipButton.disabled = active || mutation; tile.append(equipButton);
      const hideButton = button(c.hidden ? 'Wieder einblenden' : 'Ausblenden',() => mutate('/api/me/collection/visibility',{cardIds:cards.map(c=>c.id),hidden:!c.hidden}),'dc-equip');
      hideButton.disabled = mutation; tile.append(hideButton);
      if (c.source === 'legacy') tile.append(el('small','dc-source','Aus deiner Goldsammlung'));
    }
    return tile;
  }
  function render() {
    if (!mount()) return;
    if (oldPanel) oldPanel.hidden = true;
    section.replaceChildren(); section.hidden = !owner;
    if (!owner) return;
    const heading = el('div','dc-heading'); heading.append(el('div','',''));
    heading.firstChild.append(el('p','dc-kicker','DEINE SAMMLUNG'),el('h2','','Sammelkarten')); heading.lastChild.lastChild.id='dc-title';
    const refreshButton = button('Aktualisieren',() => refresh()); refreshButton.disabled = loading || mutation; heading.append(refreshButton); section.append(heading);
    const intro = el('p','dc-intro','Eine Karte je '+(data?.progress?.perDraw||20)+' bearbeitete Aufgaben; je '+(data?.progress?.winsPerDraw||3)+' Quizsiege eine weitere. Dieselbe Aufgabe zählt pro Tag einmal. Deine Beats bleiben erhalten.'); section.append(intro);
    if (data) {
      const p = data.progress, progress = el('div','dc-progress');
      progress.append(el('span','',p.todayReviewed + ' heute bearbeitet'),el('strong','',p.untilNext ? 'Noch ' + p.untilNext + ' bis zur nächsten Karte' : 'Nächste Karte bereit'));
      const meter = el('progress'); meter.max=p.perDraw; meter.value=p.untilNext ? Math.max(0,p.perDraw-p.untilNext) : p.perDraw; meter.setAttribute('aria-label','Fortschritt zur nächsten Sammelkarte'); progress.append(meter); section.append(progress);
      if(data.collector){
        const c=data.collector,box=el('details','dc-collector'),summary=el('summary','',c.complete?'Gold-Ziel erreicht: nur noch Gold, Holo und Mythisch':c.premiumFigures+' von '+c.totalFigures+' Figuren mindestens in Gold gesammelt');box.append(summary);
        box.append(el('p','',c.complete?'Gold, Holo und Mythisch haben ab jetzt die gleiche Chance. Duplikate sind unbegrenzt möglich.':'Zuerst sammelst du jede Figur mindestens in Gold, Holo oder Mythisch. Bis dahin bekommst du bei neuen Ziehungen keine doppelte Kombination aus Figur und Seltenheit. Bereits gesammelte Figuren zählen auch nach einem Tausch weiter.'));
        box.append(el('p','dc-odds','Chance für die nächste Karte: '+(c.odds||[]).filter(r=>r.percent>0).map(r=>r.name+' '+r.percent.toLocaleString('de-AT',{maximumFractionDigits:1})+' %').join(' · ')));
        if(!c.complete)box.append(el('p','field-help','Zu Beginn: Bronze 55 %, Silber 28 %, Gold 12 %, Holo 4 %, Mythisch 1 %. Sind niedrigere Stufen vollständig, steigen die Chancen der verbleibenden Stufen.'));section.append(box);
      }
      const pending = data.cards.filter(c => !c.revealedAt);
      if (data.pendingDraws || pending.length || readStorage(storageKey('request'))) {
        const claim = el('div','dc-claim');
        claim.append(el('span','',data.pendingDraws ? data.pendingDraws + (data.pendingDraws === 1 ? ' neue Karte wartet auf dich.' : ' neue Karten warten auf dich.') : pending.length + (pending.length === 1 ? ' Karte ist noch verdeckt.' : ' Karten sind noch verdeckt.')));
        const b=button(data.pendingDraws || readStorage(storageKey('request')) ? 'Karte abholen' : 'Karte aufdecken',() => data.pendingDraws || readStorage(storageKey('request')) ? draw() : openCard(pending[0]),'button primary'); b.disabled=mutation; claim.append(b); section.append(claim);
      }
      const tools = el('div','dc-tools'),label=el('label','','Seltenheit'),select=el('select'); select.id='dc-rarity-filter';label.htmlFor=select.id;
      for (const r of [{id:'all',name:'Alle'},...RARITIES]) { const o=el('option','',r.name);o.value=r.id;select.append(o); } select.value=filter;
      select.onchange=()=>{filter=select.value;render();$('dc-rarity-filter')?.focus();};tools.append(label,select,el('span','dc-total',data.cards.length+' Karten'));section.append(tools);
      const showLabel=el('label','','Ansicht'),show=el('select');show.id='dc-visibility-filter';showLabel.htmlFor=show.id;
      for(const[value,text]of[['visible','Sichtbare Karten'],['hidden','Ausgeblendete Karten'],['all','Alle Karten']]){const o=el('option','',text);o.value=value;show.append(o);}show.value=visibility;show.onchange=()=>{visibility=show.value;render();$('dc-visibility-filter')?.focus();};tools.append(showLabel,show);
      section.append(el('p','field-help','Doppelte Karten erscheinen zusammen mit ihrer Anzahl. Ausgeblendete Karten sind auch für Freundinnen und Freunde verborgen.'));
      const grid=el('div','dc-grid');
      const groups=new Map(); for (const c of data.cards) {
        if (filter !== 'all' && (!c.revealedAt || c.rarity !== filter)) continue;
        if(visibility==='visible'&&c.hidden || visibility==='hidden'&&!c.hidden)continue;
        const key=c.revealedAt ? c.figureId+':'+c.rarity+':'+!!c.hidden : c.id;
        if (!groups.has(key)) groups.set(key,[]); groups.get(key).push(c);
      }
      for (const list of groups.values()) grid.append(makeCard(list.find(c=>c.id===data.activeCardId)||list[0],list.length,list));
      if (!groups.size) grid.append(el('p','dc-empty',!data.cards.length ? 'Deine Sammlung beginnt mit deiner ersten Karte.' : 'In dieser Ansicht sind keine Karten vorhanden.'));
      section.append(grid);
    }
    const status=el('p','dc-status',error || (loading && !data ? 'Sammlung wird geladen …' : '')); status.setAttribute('role','status'); section.append(status);
  }
  async function refresh({autoReveal=false} = {}) {
    if (!account()) return null;
    if (mutation) { wantedRefresh=true; wantedAuto ||= autoReveal; return clone(data); }
    if (inFlight) { wantedAuto ||= autoReveal; return inFlight; }
    const current=stamp(), version=revision; loading=true;render();
    const request=(async()=>{
      await Promise.resolve();
      try { const result=await cloud().api('/api/me/collection'); if (valid(current) && version===revision) accept(result,autoReveal || wantedAuto); return valid(current) ? clone(data) : null; }
      catch(e) { if(valid(current)){error=e.status===404 ? 'Die Sammlung ist gerade nicht erreichbar. Bitte versuche es später noch einmal.' : e.message || 'Die Sammlung konnte nicht geladen werden.';render();} return null; }
      finally { if(valid(current)&&inFlight===request){const retry=version!==revision,auto=wantedAuto;loading=false;inFlight=null;wantedAuto=false;render();if(retry)refresh({autoReveal:auto});} }
    })(); inFlight=request; return request;
  }
  function requestId() {
    const key=storageKey('request');let id=readStorage(key);
    if(typeof id !== 'string' || !id) { id=crypto.randomUUID();writeStorage(key,id); }
    return id;
  }
  async function mutate(path,payload,onSuccess) {
    if (!account() || mutation) return;
    const current=stamp(); mutation=true;revision++;render();renderDialog();
    try { const response=await cloud().api(path,{method:'POST',data:payload}); if(!valid(current))return;accept(response.collection);await onSuccess?.(response); }
    catch(e) { if(valid(current)){error=e.message||'Das hat gerade nicht geklappt. Bitte versuche es erneut.';render();renderDialog(error);} }
    finally { if(valid(current)){mutation=false;render();renderDialog();if(wantedRefresh){const auto=wantedAuto;wantedRefresh=wantedAuto=false;refresh({autoReveal:auto});}scheduleAuto();} }
  }
  async function draw(automatic = false) {
    if(!account() || mutation)return;
    const id=requestId();
    return mutate('/api/me/collection/draw',{requestId:id},response=>{
      writeStorage(storageKey('request'),null);autoPending=false;const c=card(response.card);
      if(c){if(automatic&&!safeToOpen()){autoCardId=c.id;autoPending=true;}else{autoCardId='';openCard(c);}}
    });
  }
  async function reveal() {
    if(!dialogCard || dialogCard.revealedAt || mutation)return;
    const id=dialogCard.id;
    return mutate('/api/me/collection/reveal',{cardId:id},response=>{const c=card(response.card);if(c && dialogCard?.id===id){dialogCard=c;renderDialog();}});
  }
  async function equip(c) {
    if(!c?.revealedAt || mutation)return;
    return mutate('/api/me/collection/equip',{cardId:c.id},response=>{
      if(response.state)cloud().applyServer({state:response.state},true);
      window.Disco?.toast?.('Profilkarte ausgewählt.');
    });
  }
  function ensureDialog() {
    if(dialog?.isConnected)return;
    dialog=el('dialog','dc-dialog');dialog.id='dc-reveal-dialog';dialog.setAttribute('aria-labelledby','dc-dialog-title');document.body.append(dialog);
    const currentDialog=dialog;
    currentDialog.addEventListener('close',()=>{
      if(dialog!==currentDialog)return;
      dialogCard=null;currentDialog.replaceChildren();
      const replacement=[...(section?.querySelectorAll('[data-card-id]')||[])].find(n=>n.dataset.cardId===returnCardId);
      if(returnFocus?.isConnected)returnFocus.focus();else if(replacement)replacement.focus();else section?.querySelector('button:not(:disabled)')?.focus();
      returnFocus=null;returnCardId='';
    });
    currentDialog.addEventListener('click',e=>{if(e.target===currentDialog)currentDialog.close();});
  }
  function openCard(c) {
    if(!c || document.querySelector('dialog[open]'))return;
    ensureDialog();returnFocus=document.activeElement;returnCardId=c.id;dialogCard=card(c);renderDialog();dialog.showModal();
    dialog.querySelector('button.dc-reveal-button,button')?.focus();
  }
  function renderDialog(message = '') {
    if(!dialogCard || !dialog)return;
    const hadFocus=dialog.contains(document.activeElement);
    const c=dialogCard;dialog.replaceChildren();
    const top=el('div','dc-dialog-top');const title=el('h2','',c.revealedAt ? 'Deine neue Sammelkarte' : 'Eine Karte für dich');title.id='dc-dialog-title';
    top.append(title);if(c.revealedAt&&window.DiscoDocusArt){const buddy=window.DiscoDocusArt.create('skating');buddy.classList.add('dc-dino','dino-celebrate');top.append(buddy);}top.append(button('Schließen',()=>dialog.close(),'dc-dialog-close'));dialog.append(top);
    const face=el('div','dc-reveal-card '+(c.revealedAt ? 'dc-rarity-'+(c.rarity||'bronze') : 'dc-sealed'));
    if(c.revealedAt) {
      const image=art(c);if(image){const b=button(name(c)+' ganz ansehen',()=>{dialog.close();openFigure(c);},'dc-card-button');b.setAttribute('aria-label',b.textContent);b.textContent='';b.append(image);face.append(b);}else face.append(button('Figurenbilder aktualisieren',()=>window.DiscoUpdate?.refresh(),'button secondary'));
      face.append(el('p','dc-rarity-label',rarity(c)),el('h3','',name(c)));
      dialog.append(el('p','dc-dialog-copy','Diese Karte gehört jetzt zu deiner Sammlung.'));
    } else {
      const b=button(mutation ? 'Karte wird aufgedeckt …' : 'Karte aufdecken',reveal,'dc-reveal-button');b.disabled=mutation;
      b.setAttribute('aria-label',b.textContent);b.textContent='';
      const seal=el('span','dc-seal'),ball=el('img');ball.src='assets/disco-ball.svg';ball.alt='';seal.append(ball);b.append(seal,el('span','dc-reveal-instruction',mutation ? 'Wird aufgedeckt …' : 'Antippen zum Aufdecken'));face.append(b);
      dialog.append(el('p','dc-dialog-copy','Decke deine Karte auf, um die Figur und ihre Seltenheit zu sehen.'));
    }
    dialog.append(face);
    const status=el('p','dc-dialog-status',message || error);status.setAttribute('role','status');dialog.append(status);
    const actions=el('div','dc-dialog-actions');
    if(c.revealedAt){const active=data?.activeCardId===c.id,b=button(active?'Deine Profilkarte':'Als Profilkarte verwenden',()=>equip(c),'button primary');b.disabled=active||mutation;actions.append(b);}
    actions.append(button('Weiterlernen',()=>dialog.close(),'button secondary'));dialog.append(actions);
    if(dialog.open&&(hadFocus||document.activeElement===document.body))dialog.querySelector('.dc-reveal-button:not(:disabled),.dc-dialog-actions .primary:not(:disabled),.dc-dialog-close')?.focus();
  }
  function safeToOpen() {
    return !document.hidden && !document.querySelector('dialog[open]') && !document.activeElement?.closest('input,textarea,select,[contenteditable="true"]') &&
      ['home','finish','club','progress'].includes(document.body.dataset.view || 'home');
  }
  function scheduleAuto() {
    clearTimeout(autoTimer);if(!autoPending || mutation || !owner)return;
    autoTimer=setTimeout(()=>{
      if(!autoPending || !account() || !safeToOpen())return;
      const queued=data?.cards.find(c=>c.id===autoCardId&&!c.revealedAt);
      if(queued){autoPending=false;autoCardId='';openCard(queued);return;}
      if(data?.pendingDraws){autoPending=false;draw(true);return;}
      const c=data?.cards.find(c=>!c.revealedAt && c.source!=='legacy');if(c){autoPending=false;openCard(c);}else autoPending=false;
    },600);
  }
  window.DiscoCollection={refresh,cardArt:art,cardName:name,rarityName:rarity,snapshot(){account();return clone(data);},render(){account();render();},reset};
  window.addEventListener('disco:login',()=>{account();refresh();});
  window.addEventListener('disco:logout',reset);
  window.addEventListener('disco:server-state',()=>{if(account())refresh({autoReveal:true});});
  window.addEventListener('disco:view',e=>{account();if(e.detail==='cards')refresh();scheduleAuto();});
  document.addEventListener('focusout',scheduleAuto);document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleAuto();});
  const start=()=>{mount();account();if(owner)refresh();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
