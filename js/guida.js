// La guida delle caverne: sei gesti, uno alla volta. Ogni lezione si compie facendola, e chi corre avanti non viene trattenuto

/* passo: la lezione in corso, LEZIONI.length quando non ce ne sono più   fatta: secondi per cui resta il segno di riuscita   dice: la frase che lo accompagna
   giro, corsa, fuoco, salti, prede: quanto si è già fatto da quando la guida è cominciata   lago: si impara a saltare davanti all'acido   colonna: la prossima da raggiungere */
const GU = { passo: 6, fatta: 0, dice: '', giro: 0, corsa: 0, fuoco: 0, salti: 0, prede: 0, lago: false, colonna: 0, yaw: 0, pitch: 0, terra: true };
const IMPARATA = 'xenogenesi-guida', RIVA = -35.5;   // la prima resta su questo dispositivo: la guida è già stata finita o chiusa. La seconda è la sponda oltre il lago

/* il ragno più vicino fra quelli che si possono colpire da qui */
function preda() { let m = null, r = 26; for (const b of bugs) { const d = Math.hypot(b.x - H.p.x, b.z - H.p.z); if (d < r && b.m.visible && b.st != 'agguato' && b.q == H.q && (b.q || bank(b.z) == bank(H.p.z))) { r = d; m = b; } } return m; }
const doveP = V(0, 0, 0), sopraRagno = () => { const b = preda(); return b && doveP.set(b.x, b.y + 2 * b.h + .35, b.z); };
/* la colonna dopo quella su cui poggia i piedi l'esploratrice, poi la riva. In volo resta quella verso cui salta: se cambiasse prima, chi la segue passerebbe oltre e finirebbe nell'acido */
function prossimaColonna() {
  if (H.ground) for (let i = 0; i < 4; i++) if (H.p.y > plats[i].top - .3 && Math.hypot(H.p.x - plats[i].x, H.p.z - plats[i].z) < plats[i].r) GU.colonna = i + 1; if (H.p.z > -20) GU.colonna = 0;
  const q = plats[GU.colonna]; return GU.colonna < 4 ? doveP.set(q.x, q.top + SOPRA, q.z) : doveP.set(.4, floorH(.4, -37.2) + SOPRA, -37.2);
}
const SOPRA = 1.1, approdo = add(cave, G.tor(1.1, .06, 6, 40), glow(COL.coral, 2.5), 0, 0, 0, Math.PI / 2); approdo.castShadow = approdo.visible = false;   // l'anello luminoso dove atterrare: si vede anche quando l'esploratrice copre la freccia

const altare = () => Math.hypot(H.p.x - RELIC.x, H.p.z - RELIC.z) < 6;   // da terra la reliquia non si prende: serve un salto

const oppure = v => typeof v == 'function' ? v() : v;   // un valore fisso, oppure deciso al momento
/* figura: il disegno   indica: il comando che pulsa   qui: il punto della scena sotto la freccia   fatto: riuscita   serve: se è falso la lezione si salta. I testi stanno in una riga o due anche sul telefono */
const LEZIONI = [
  { figura: coarse ? 'dito' : 'mouse', testo: () => coarse ? 'Trascina il dito sulla scena per guardarti intorno.' : 'Clicca sulla scena, poi muovi il mouse per guardarti intorno.', fatto: () => GU.giro > .6 },
  { figura: coarse ? 'leva' : 'tasti', indica: 'stick', testo: () => coarse ? 'Muovi la leva a sinistra per correre.' : 'Corri con W, A, S e D.', fatto: () => GU.corsa > 3 },
  { figura: coarse ? 'spara' : 'clic', indica: 'fire', qui: sopraRagno, testo: () => preda() ? coarse ? 'Un ragno! Puntalo con il mirino e tieni premuto Spara.' : 'Un ragno! Puntalo e tieni premuto il tasto sinistro.' : coarse ? 'Tieni premuto Spara per sparare.' : 'Tieni premuto il tasto sinistro per sparare.',
    fatto: () => GU.prede > 0 || GU.fuoco > .5 && !preda() || GU.lago && H.p.z < -20 },
  { figura: 'salta', indica: 'jump', qui: () => GU.lago && prossimaColonna(), testo: () => GU.lago ? coarse ? 'L’acido brucia. Tocca Salta e passa da una colonna all’altra.' : 'L’acido brucia. Con la barra spazio salti da una colonna all’altra.' : coarse ? 'Tocca Salta per saltare.' : 'Con la barra spazio salti.',
    fatto: () => GU.lago ? H.relic || H.p.z < RIVA : GU.salti > 0 },
  { figura: () => altare() ? 'salta' : 'mappa', indica: () => altare() ? 'jump' : 'map', qui: () => altare() && doveP.copy(relic.position).setY(relic.position.y + .7), testo: () => altare() ? 'Salta sull’altare e prendi la reliquia.' : 'Segui il punto azzurro sulla mappa: è la reliquia.', fatto: () => H.relic, serve: () => mondo == 1 },
  { figura: 'sali', indica: 'swap', testo: () => coarse ? 'Una nuova epoca ti aspetta: sali alla colonia.' : 'Una nuova epoca ti aspetta: premi V e sali alla colonia.', fatto: () => false, serve: () => mondo == 1 && H.relic && C.era < 2 && !H.open && !STANZE.some(q => q.membrana && q.aperta) },
];
const impara = () => GU.passo < LEZIONI.length, insegna = () => impara() && view == 'cave' && !(H.q && GU.passo > 2);   // le ultime lezioni parlano della grotta: nelle caverne laterali aspettano fuori
const cautela = () => impara() && !H.relic ? .5 : 1, ultimaCella = () => impara() && !H.relic ? Math.min(1, H.hp) : 0;   // chi sta imparando viene notato da più vicino e, prima della reliquia, non soccombe
const imparata = () => { try { return !!localStorage.getItem(IMPARATA); } catch { return false; } };

/* passa alla lezione n, o alla prima che serve ancora */
function lezione(n) {
  GU.fatta = 0; GU.dice = ''; GU.lago = mondo == 1 && !H.relic; while (n < LEZIONI.length && (LEZIONI[n].fatto() || LEZIONI[n].serve?.() === false)) n++; GU.passo = n; if (n >= LEZIONI.length) conserva(IMPARATA, 1);
}
/* n: da quale lezione. Con LEZIONI.length la guida non c'è, ma non vale come già imparata */
function resetGuida(n = 0) { Object.assign(GU, { fatta: 0, dice: '', giro: 0, corsa: 0, fuoco: 0, salti: 0, prede: 0, colonna: 0, yaw: H.yaw, pitch: H.pitch, terra: H.ground }); if (n >= 0 && n < LEZIONI.length) lezione(Math.floor(n)); else GU.passo = LEZIONI.length; }
function finisciGuida() { lezione(LEZIONI.length); }
function chiudiGuida() { finisciGuida(); say('Puoi ripetere la guida dal menu di pausa.', 4); hud(); }

/* guarda che cosa fa chi gioca e quando un gesto è riuscito lo segna */
function stepGuida(dt) {
  if (approdo.visible = insegna() && GU.passo == 3 && GU.lago && !(GU.fatta > 0)) { const q = prossimaColonna(); approdo.position.set(q.x, q.y - SOPRA + .07, q.z); approdo.scale.setScalar(1 + (calm ? 0 : .14 * Math.sin(time * 5))); }
  if (!impara()) return; if (view != 'cave') { if (H.relic && GU.passo > 3) finisciGuida(); return; }
  GU.giro += Math.abs(H.yaw - GU.yaw) + Math.abs(H.pitch - GU.pitch); GU.yaw = H.yaw; GU.pitch = H.pitch; if (H.down > 0) return;
  if (H.ground) GU.corsa += Math.hypot(H.v.x, H.v.z) * dt; if (firing) GU.fuoco += dt; if (GU.terra && !H.ground && H.v.y > 4) GU.salti++; GU.terra = H.ground;
  if (GU.fatta > 0) { if ((GU.fatta -= dt) <= 0) lezione(GU.passo + 1); return; }
  const l = LEZIONI[GU.passo]; if (!l.fatto()) { if (l.serve?.() === false) lezione(GU.passo + 1); return; }
  const colpo = GU.passo == 2 && GU.prede > 0; GU.dice = colpo ? 'La luce azzurra che lascia un ragno ti ridà energia.' : ''; GU.fatta = colpo ? 3.4 : .7; tone(.12, .1, 880, 880, 'sine'); setTimeout(() => tone(.22, .1, 1320, 1320, 'sine'), 90);
}

/* ---------- quello che si vede ---------- */
const FIGURE = {   // 48 punti di lato. va: la parte che si muove   k: corallo, p: pieno, t: tenue
  dito: '<path class="t" d="M13 22h22"/><path d="M9 17l-5 5 5 5M39 17l5 5-5 5"/><circle class="va lato p" cx="24" cy="22" r="7"/>',
  mouse: '<path d="M8 18l-5 5 5 5M40 18l5 5-5 5"/><g class="va lato"><rect class="f" x="17" y="11" width="14" height="24" rx="7"/><path d="M24 12v8"/></g>',
  leva: '<circle class="t" cx="24" cy="25" r="17"/><path d="M19 8l5-5 5 5"/><circle class="va su p" cx="24" cy="25" r="7.5"/>',
  tasti: '<rect class="va giu k" x="17.5" y="9" width="13" height="13" rx="2.5"/><rect x="3" y="24" width="13" height="13" rx="2.5"/><rect x="17.5" y="24" width="13" height="13" rx="2.5"/><rect x="32" y="24" width="13" height="13" rx="2.5"/>',
  spara: '<circle cx="18" cy="18" r="9"/><path d="M18 5v6M18 25v6M5 18h6M25 18h6"/><circle class="va preme k" cx="35" cy="35" r="7.5"/>',
  clic: '<rect x="14" y="7" width="20" height="34" rx="10"/><path class="va preme k" d="M23 8.5a9 9 0 0 0-8 9V21h8z"/><path d="M24 8v13M15 22h18"/>',
  salta: '<path class="f" d="M4 43V33h13v10M31 43V28h13v15"/><path class="t" d="M12 26C16 9 30 7 36 20"/><circle class="va balzo p" cx="11" cy="27" r="4.5"/>',
  mappa: '<path d="M7 12l11-4 12 4 11-4v28l-11 4-12-4-11 4z"/><path class="t" d="M18 8v28M30 12v28"/><circle class="va batte i" cx="24" cy="18" r="5"/>',
  sali: '<path d="M4 25h11v18M44 25H33v18"/><g class="va su"><path class="c" d="M24 43V13M15 21l9-9 9 9"/></g>',
  fatto: '<path class="s" d="M12 25l9 9 16-19"/>',
};
const INDICATI = ['stick', 'fire', 'jump', 'map', 'swap']; let figura = '';
function mostraGuida() {
  const si = insegna(), l = LEZIONI[GU.passo], vede = si && $('msg').hidden && $('alarm').hidden, f = !vede ? figura : GU.fatta > 0 ? 'fatto' : oppure(l.figura), mappa = !si || GU.passo > 3 || H.relic, su = si && !(GU.fatta > 0) && oppure(l.indica);
  document.body.classList.toggle('impara', si); document.body.classList.toggle('senzamappa', !mappa); for (const i of INDICATI) $(i).classList.toggle('indica', i == su);
  $('lezione').hidden = !vede; $('mano').hidden = !vede || !coarse || GU.passo > 0 || GU.fatta > 0 || ptr.size > 0; if (!vede) return;
  if (f != figura) { figura = f; $('figura').innerHTML = `<svg viewBox="0 0 48 48">${FIGURE[f]}</svg>`; } $('lezione').classList.toggle('fatta', f == 'fatto'); $('lezione').classList.toggle('stretta', mappa);
  scrivi($('quale'), `${GU.passo + 1} di ${LEZIONI.length}.`); scrivi($('cosaFare'), GU.dice || l.testo());
}
/* la freccia sopra il ragno o la colonna. Se sono fuori dallo schermo sta sul bordo e dice da che parte girarsi */
const doveS = V(0, 0, 0);
function segnala() {
  const e = $('segno'), q = insegna() && !(GU.fatta > 0) && !H.down && LEZIONI[GU.passo].qui?.(); if (e.hidden == !!q) e.hidden = !q; if (!q) return;
  const W = innerWidth, A = innerHeight, davanti = doveS.copy(q).applyMatrix4(cam.matrixWorldInverse).z < -.1, destra = doveS.x > 0; doveS.copy(q).project(cam); let x = (doveS.x + 1) / 2 * W, y = (1 - doveS.y) / 2 * A;
  const lato = !davanti || x < 30 || x > W - 30; if (lato) { x = destra ? W - 76 : 76; y = A * .5 + 20; } const sopra = !lato && y < 40; if (!lato) y = sopra ? 110 : clamp(y, 70, A - 40);
  e.classList.toggle('lato', lato); e.classList.toggle('destra', lato && destra); e.classList.toggle('sopra', sopra); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
}

$('basta').onclick = chiudiGuida; addEventListener('keydown', e => { if (e.code == 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey && !fermo && insegna()) chiudiGuida(); });
$('ripeti').onclick = () => { continua(); if (view == 'colony') passo = 0; else { resetGuida(); $('msg').hidden = true; sayT = 0; } hud(); };   // chi la chiede la vede subito: il messaggio che c'era si toglie
