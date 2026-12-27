// I titoli di coda: scorrono sulle scene del gioco dopo il finale e si rivedono dal menu di pausa. I nomi si cambiano in index.html, dentro #rullo

/* la prima riga appare al centro e aspetta, poi tutto sale; l'ultima si ferma al centro. Tempi in secondi
   apre, chiude: quanto restano ferme la prima e l'ultima riga   schermo: quanto impiega una riga ad attraversare tutto lo schermo   spinta: quanto dura la partenza, e la frenata   buio: passaggio da una scena all'altra */
const TITOLI = { apre: 3, chiude: 3.6, schermo: 9.5, spinta: 1.4, buio: 1.1 };
/* dove passa la telecamera, come nelle pagine della storia. Su Nivalis ci sono i fari, nelle caverne il lago */
const SCENE = {
  1: [{ luogo: 'cave', da: [0, 4.2, 3], a: [0, 3, -9], verso: [0, 1.4, -30] }, { luogo: 'colony', da: [-20, 9, 24], a: [-6, 7, 27], verso: [0, 2.5, 0] }, { luogo: 'cave', da: [-3.2, 2.4, -39], a: [2.6, 2.8, -41], verso: [0, 2.3, -48] }],
  2: [{ luogo: 'cave', da: [3, 7, -60], a: [0, 6, -70], verso: [-6, 5.5, -90] }, { luogo: 'colony', da: [-20, 9, 24], a: [-6, 7, 27], verso: [0, 2.5, 0] }, { luogo: 'cave', da: [0, 5, -4], a: [0, 6.5, -10], verso: [0, 12, -60] }],
};
const TC = { t: -1, scena: -1, corsa: 0, nota: 0, poi: null };                    // t: secondi dall'inizio, sotto zero quando sono chiusi   corsa: secondi in cui la colonna si muove   nota: la prossima da suonare
/* una melodia lenta: quattro accordi in giro, una nota ogni mezzo secondo e un basso all'inizio di ogni accordo */
const ACCORDI = [[110, 220, 261.6, 329.6, 440], [87.3, 174.6, 261.6, 349.2, 440], [130.8, 196, 261.6, 329.6, 392], [98, 196, 246.9, 293.7, 392]], MELODIA = [1, 2, 3, 4, 3, 2, 3, 4], PASSO = .5;
function suona(n) { const a = ACCORDI[Math.floor(n / 8) % 4], f = a[MELODIA[n % 8]]; tone(2.4, .075, f, f, 'sine'); tone(1.2, .02, f * 2, f * 2, 'triangle'); if (n % 8 == 0) tone(4.2, .12, a[0], a[0], 'triangle'); }

/* parte piano, va a velocità costante, frena: da 0 a 1 in T secondi */
function tratto(t, T, r) { const v = 1 / (T - r); return t <= 0 ? 0 : t >= T ? 1 : t < r ? v * t * t / r / 2 : t > T - r ? 1 - v * (T - t) ** 2 / r / 2 : v * (t - r / 2); }
const mezzo = e => e.offsetTop + e.offsetHeight / 2;

function apriTitoli(poi) {
  Object.assign(TC, { t: 0, scena: -1, nota: 0, poi }); fermo = 'titoli'; if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.add('racconto'); $('titoli').hidden = false; $('titoli').focus({ preventScroll: true });
  const r = $('rullo'), strada = mezzo(r.lastElementChild) - mezzo(r.firstElementChild); TC.corsa = strada / innerHeight * TITOLI.schermo + TITOLI.spinta; stepTitoli(0);
}
function chiudiTitoli() { if (TC.t < 0) return; TC.t = -1; fermo = ''; veil = 1; $('titoli').hidden = true; document.body.classList.remove('racconto'); document.activeElement?.blur(); TC.poi(); }
/* un fotogramma: restituisce quanto è scura la scena */
function stepTitoli(dt) {
  TC.t += dt; const { apre, chiude, spinta, buio } = TITOLI, l = SCENE[mondo], T = apre + TC.corsa + chiude, t = TC.t; if (t >= T) { chiudiTitoli(); return 1; }
  const r = $('rullo'), k = calm ? Math.round((r.children.length - 1) * clamp((t - apre / 2) / (T - apre), 0, 1)) : tratto(t - apre, TC.corsa, spinta), a = mezzo(r.firstElementChild), b = calm ? mezzo(r.children[k]) : lerp(a, mezzo(r.lastElementChild), k); r.style.transform = `translateY(${innerHeight / 2 - b}px)`; r.style.opacity = Math.min(1, t / 1.6);
  while (t > .8 + TC.nota * PASSO && t < T - 2.5) suona(TC.nota++);
  const n = Math.min(l.length - 1, Math.floor(t / T * l.length)), D = T / l.length, u = t - n * D, s = l[n]; if (n != TC.scena) { TC.scena = n; inquadra(s); }
  const q = calm ? 1 : u / D; cam.position.fromArray(s.da).lerp(ripresa.fromArray(s.a), q); cam.fov = cam.aspect < 1 ? 74 : 50; cam.lookAt(ripresa.fromArray(s.verso)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (view == 'cave') { torch.position.copy(cam.position); torch.target.position.fromArray(s.verso); }
  return clamp(Math.max(1 - u / buio, 1 - (D - u) / buio), 0, 1);
}
/* prepara la scena senza spostare la vista della colonia che aveva chi gioca: le ombre seguono quella vista */
function inquadra(s) { const { tx, tz } = C; if (view != s.luogo) setView(s.luogo); Object.assign(C, vistaBase()); view == 'cave' ? stepCave(0, time) : stepLand(0, time); C.tx = tx; C.tz = tz; }

$('saltaTitoli').onclick = chiudiTitoli;
$('vediTitoli').onclick = () => { const v = view; continua(); apriTitoli(() => { setView(v); v == 'cave' ? stepCave(0, time) : stepLand(0, time); pausa(); }); };
/* finché scorrono la tastiera non comanda il gioco: Esc li salta */
addEventListener('keydown', e => { if (fermo != 'titoli' || e.ctrlKey || e.metaKey || e.altKey || e.code == 'Tab' || /^F\d/.test(e.code)) return; e.stopImmediatePropagation(); audio(); const suBottone = document.activeElement == $('saltaTitoli') && ['Enter', 'Space'].includes(e.code); if (!suBottone) e.preventDefault(); if (e.code == 'Escape' && !e.repeat) chiudiTitoli(); }, true);
