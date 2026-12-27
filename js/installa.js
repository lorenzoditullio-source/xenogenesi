// Installazione dal browser: copia sul dispositivo per giocare senza rete e pulsante Installa

{
  const dentro = window.top != window || !!window.claude, b = document.getElementById('installa'), i = document.getElementById('istruzioni'), gia = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const sicuro = location.protocol == 'https:' || location.protocol == 'http:' && isSecureContext;
  if (sicuro && !dentro && navigator.serviceWorker) {
    /* arriva una versione nuova: se il gioco si sta ancora caricando si riparte subito, altrimenti sceglie js/aggiorna.js il momento */
    let vecchia = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!vecchia) { vecchia = true; return; } if (window.__x) stepAggiorna(0); else location.reload(); });
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    if (!gia) {
      let invito = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = i.hidden = true; });
      const mela = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; if (mela) b.hidden = false;
      b.onclick = async () => { if (!invito) { i.hidden = !i.hidden; return; } const q = invito; invito = null; b.hidden = true; q.prompt(); };
    }
  }
}
