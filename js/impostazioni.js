// Pausa e impostazioni: valgono su questo dispositivo e restano fra una partita e l'altra

const LIVELLI = {   // moltiplicatori: danni subiti, ragni per ondata, attesa fra le ondate, resistenza dei ragni
  facile: { danni: .5, ragni: .7, attesa: 1.35, resistenza: .75, dice: 'Colpi più leggeri, ondate più piccole e più distanti.' },
  normale: { danni: 1, ragni: 1, attesa: 1, resistenza: 1, dice: 'L’equilibrio pensato per la prima partita.' },
  difficile: { danni: 1.5, ragni: 1.3, attesa: .8, resistenza: 1.3, dice: 'Colpi più pesanti, ragni più duri, poco respiro.' },
};
const TASTI = [.85, 1, 1.2], imp = { volume: 100, musica: 80, vista: 100, tasti: 1, livello: 'normale' };
const liv = () => LIVELLI[terraMia() ? imp.livello : DU.livello], guadagno = () => VOLUME * imp.volume / 100;
try {
  const s = JSON.parse(localStorage.getItem('xenogenesi-impostazioni')) || {};
  if (s.volume >= 0 && s.volume <= 100) imp.volume = +s.volume; if (s.musica >= 0 && s.musica <= 100) imp.musica = +s.musica; if (s.vista >= 40 && s.vista <= 200) imp.vista = +s.vista; if (TASTI.includes(s.tasti)) imp.tasti = s.tasti; if (Object.hasOwn(LIVELLI, s.livello)) imp.livello = s.livello;
} catch { }

/* mostra i valori scelti e li applica */
function applica() {
  if (master) master.gain.value = guadagno(); document.documentElement.style.setProperty('--g', imp.tasti);
  for (const k of ['volume', 'musica', 'vista']) { const e = $(k); e.value = imp[k]; e.style.setProperty('--p', (imp[k] - e.min) / (e.max - e.min)); $(k + 'V').textContent = k != 'vista' && !imp[k] ? k == 'volume' ? 'spento' : 'spenta' : imp[k] + '%'; }
  for (const k of ['tasti', 'livello']) for (const b of $(k).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v == imp[k]); $('dice').textContent = liv().dice;
}
function imposta(k, v) { imp[k] = v; applica(); try { localStorage.setItem('xenogenesi-impostazioni', JSON.stringify(imp)); } catch { } }
for (const k of ['volume', 'musica', 'vista']) $(k).addEventListener('input', e => imposta(k, +e.target.value)); $('volume').addEventListener('change', () => tone(.25, .2, 520, 520, 'sine'));   // fa sentire il volume scelto
for (const k of ['tasti', 'livello']) $(k).onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) imposta(k, k == 'tasti' ? +v : v); };
applica();

/* ---------- pausa ---------- */
function pausa() {
  if (fermo || pagina >= 0 || C.over || !$('win').hidden) return; fermo = 'pausa'; for (const k in keys) keys[k] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock();
  lascia(false); $('fermo').textContent = DU.on ? 'Il gioco continua' : 'Partita in pausa'; $('obiettivo').textContent = DU.on ? `Finché il menu è aperto nessuno può colpirti. ${riepilogo()}` : SF.on ? `Sfida a ondate: ondata ${SF.n}, ${migliaia(SF.punti)} punti.` : riepilogo(); $('apriSf').hidden = !SF.on && !sfidabile(); $('apriSf').textContent = SF.on ? 'Chiudi la sfida e segna il punteggio' : 'Sfida a ondate'; for (const i of ['apriClass', 'rileggi', 'vediTitoli', 'ripeti', 'ricomincia']) $(i).classList.toggle('spento', SF.on || DU.on && (i != 'apriClass') && !(i == 'ricomincia' && DU.capo)); for (const i of ['livello', 'lLivello', 'dice']) $(i).classList.toggle('spento', !terraMia()); $('apriDue').classList.toggle('spento', SF.on); $('apriDue').textContent = DU.on ? `In due con ${AL.nome}` : FILO.stato ? `Stanza ${FILO.codice}` : 'Gioca in due'; $('ripeti').hidden = view == 'colony' && Q.won; $('menu').hidden = false; $('menu').scrollTop = 0; document.activeElement?.blur(); salva();
}
function continua() { if (fermo != 'pausa') return; fermo = ''; $('menu').hidden = true; document.activeElement?.blur(); }
function lascia(si) { $('uscita').hidden = !si; $('ricomincia').hidden = si; }
$('pausa').onclick = pausa; $('continua').onclick = continua; $('ricomincia').onclick = () => lascia(true); $('lascia').onclick = () => lascia(false);
$('davvero').onclick = () => { continua(); cancella(); newGame(); if (!DU.on) apriStoria(); };
/* in pausa la tastiera serve solo al menu */
addEventListener('keydown', e => { if (fermo != 'pausa' || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (['Escape', 'KeyP'].includes(e.code) && !e.repeat) { e.preventDefault(); continua(); } }, true);
addEventListener('keydown', e => { if (e.code == 'KeyP' && !e.repeat && !e.ctrlKey && !e.metaKey) pausa(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
/* con il mirino attivo Esc lo usa il browser per ridare il puntatore: chi lo preme vuole fermarsi */
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && view == 'cave' && !trans) pausa(); });
