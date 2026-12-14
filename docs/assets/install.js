(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const guide = $('install-dialog'), nativeButton = $('install-native'), status = $('install-status');
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installPrompt = null, prompting = false;
  function updateInstallState() {
    nativeButton.hidden = !installPrompt || standalone();
    nativeButton.disabled = prompting;
    status.textContent = standalone() ? 'Disco ist bereits als App geöffnet.' : '';
  }
  function openGuide() {
    updateInstallState();
    if (!guide.open) guide.showModal();
  }
  document.addEventListener('click', event => {
    if (event.target.closest('[data-install-open]')) openGuide();
    if (event.target.closest('[data-install-close]')) guide.close();
  });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallState();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    updateInstallState();
    status.textContent = 'Disco wurde installiert. Du findest das Symbol auf deinem Gerät.';
  });
  nativeButton.onclick = async () => {
    if (!installPrompt || prompting || standalone()) return;
    const request = installPrompt;
    prompting = true;
    updateInstallState();
    try {
      await request.prompt();
      const choice = await request.userChoice;
      status.textContent = choice?.outcome === 'accepted'
        ? 'Die Installation wurde bestätigt. Öffne Disco danach über das neue Symbol.'
        : 'Du kannst Disco weiter im Browser verwenden oder die Anleitung oben nutzen.';
    } catch {
      status.textContent = 'Die Installation konnte hier nicht gestartet werden. Nutze die Anleitung für deinen Browser oben.';
    } finally {
      if (installPrompt === request) installPrompt = null;
      prompting = false;
      nativeButton.hidden = !installPrompt || standalone();
      nativeButton.disabled = false;
    }
  };
  $('prepare-offline').onclick = async () => {
    const button = $('prepare-offline'), book = $('offline-book').value;
    const paths = [...new Set(window.LATIN_DATA.cards.filter(c => c.book === book && c.audio).map(c => window.LATIN_DATA.audioPacks[c.audio]))];
    if (!('caches' in window)) {
      window.Disco.toast('Dieser Browser unterstützt das Offline-Speichern hier nicht.', true);
      return;
    }
    button.disabled = true;
    try {
      const cache = await caches.open('disco-audio-v1');
      let done = 0;
      for (const path of paths) {
        const url = new URL(path, document.baseURI);
        if (!await cache.match(url)) {
          const response = await fetch(url);
          if (!response.ok) throw Error('Eine Aufnahme konnte nicht geladen werden.');
          await cache.put(url, response);
        }
        done++;
        $('offline-status').textContent = 'Sprachaufnahmen werden gespeichert: ' + Math.round(done / paths.length * 100) + ' %';
      }
      $('offline-status').textContent = book + '-Vokabelaudio ist auf diesem Gerät offline vorbereitet.';
    } catch {
      $('offline-status').textContent = 'Noch nicht vollständig gespeichert. Du kannst den Vorgang später fortsetzen.';
    } finally {
      button.disabled = false;
    }
  };
})();
