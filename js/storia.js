// La storia prima della partita: testi e inquadrature. Il mondo resta fermo finché si legge

/* da, a: percorso della telecamera; verso: il punto guardato. Per cambiare la storia basta cambiare titolo e testo */
const STORIA = [
  { luogo: 'colony', da: [-19, 7, 17], a: [-13, 5.5, 21], verso: [0, 3, 0], titolo: 'Un viaggio di sola andata', testo: 'Abbiamo attraversato lo spazio per i cristalli di questo pianeta. Danno luce, aria e calore alla colonia. Il carburante per tornare a casa, invece, è finito all’atterraggio.' },
  { luogo: 'colony', da: [15, 2.6, -6], a: [16.5, 2, -9], verso: [23, 1.6, -17], titolo: 'Il pianeta era abitato', testo: 'Alla prima estrazione il terreno ha tremato. Da un nido poco lontano sono usciti ragni più grandi di noi. Da allora tornano a ondate, e ogni volta sono di più.' },
  { luogo: 'cave', da: [0, 4.2, 3], a: [0, 3.4, -4], verso: [0, 1.5, -24], titolo: 'Qualcuno ci ha preceduti', testo: 'Sotto la base si apre un pozzo che non abbiamo scavato noi. La comandante Varga è scesa con la sua squadra sei giorni fa. Ha trasmesso una sola immagine: una luce oltre un lago di acido. Poi più niente.' },
  { luogo: 'cave', da: [-3.2, 2.4, -38], a: [-1.6, 2.6, -41], verso: [0, 2.3, -47], titolo: 'Rinascere diversi', testo: 'Quella luce è una reliquia. Chi l’ha lasciata aveva imparato a cambiare per sopravvivere, e chiamava questo cambiamento xenogenesi. Tu sei la nostra esploratrice: segui i messaggi che Varga ha lasciato e scopri che cosa ha trovato là sotto.' },
];
let pagina = -1, pagT = 0, racconto = STORIA, dopo = null;   // racconto: le pagine aperte; dopo: che cosa succede quando finiscono
const ripresa = V(0, 0, 0);

function mostraPagina(i) {
  const s = racconto[i]; pagina = i; pagT = 0; if (view != s.luogo) setView(s.luogo); view == 'cave' ? stepCave(0, time) : stepLand(0, time);
  $('titolo').textContent = s.titolo; $('testo').textContent = s.testo; $('chiSei').hidden = i > 0 || racconto != STORIA; $('avanti').textContent = i < racconto.length - 1 ? 'Avanti' : racconto == STORIA ? 'Inizia a giocare' : racconto == rilettura ? 'Torna al gioco' : 'Continua'; $('indietro').disabled = !i; $('conta').textContent = racconto.length > 1 ? `${i + 1} di ${racconto.length}` : ''; stepStoria(0);
}
function apriStoria(pagine = STORIA, poi = newGame) { racconto = pagine; dopo = poi; if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.add('racconto'); $('storia').hidden = false; mostraPagina(0); $('storia').focus({ preventScroll: true }); }
function chiudiStoria() { if (pagina < 0) return; pagina = -1; veil = 1; document.body.classList.remove('racconto'); $('storia').hidden = true; document.activeElement?.blur(); if (dopo == newGame) contaUna('nuove'); dopo(); }   // le inquadrature spostano un po' i corpi: la partita si prepara da capo
/* rilegge l'introduzione senza toccare la partita, poi torna alla visuale di prima. Da Nivalis le caverne non si vedono: al loro posto c'è il pozzo, e si aggiungono le pagine dell'arrivo */
let rilettura = null;
const POZZO = [{ da: [shaft.x + 6, 5, shaft.z + 8], a: [shaft.x + 4, 4, shaft.z + 6] }, { da: [shaft.x - 4, 4, shaft.z + 5], a: [shaft.x - 2.5, 5, shaft.z + 3.5] }];
function rileggi(poi) {
  const v = view; let n = 0; rilettura = mondo > 1 ? [...STORIA.map(s => s.luogo == 'cave' ? { ...s, ...POZZO[n++], luogo: 'colony', verso: [shaft.x, .5, shaft.z] } : s), ...ARRIVO] : [...STORIA]; relic.visible = true;
  apriStoria(rilettura, () => { relic.visible = !H.relic; setView(v); v == 'cave' ? stepCave(0, time) : stepLand(0, time); poi(); });
}
$('rileggi').onclick = () => { continua(); rileggi(pausa); };
function avanti() { pagina < racconto.length - 1 ? mostraPagina(pagina + 1) : chiudiStoria(); }
function indietro() { if (pagina > 0) mostraPagina(pagina - 1); }

/* muove solo la telecamera, piano. Restituisce quanto è scura la scena: ogni pagina emerge dal buio */
function stepStoria(dt) {
  const s = racconto[pagina]; pagT += dt; const k = calm ? 1 : 1 - Math.exp(-pagT / 7);
  cam.position.fromArray(s.da).lerp(ripresa.fromArray(s.a), k); cam.fov = cam.aspect < 1 ? 74 : 50; cam.lookAt(ripresa.fromArray(s.verso)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (view == 'cave') { torch.position.copy(cam.position); torch.target.position.fromArray(s.verso); }
  return calm ? 0 : smooth(1 - pagT, 0, 1);
}

$('avanti').onclick = avanti; $('indietro').onclick = indietro; $('salta').onclick = chiudiStoria;
/* con il dito il pulsante risponde anche se il tocco scivola un po', e un tocco sulla scena va avanti. Il clic che il browser aggiungerebbe dopo è annullato: finirebbe sul gioco sotto */
{
  const s = $('storia'), libero = t => !t.closest('button, #istruzioni, #chiSei'); let da = null;
  s.addEventListener('touchstart', e => { const t = e.changedTouches[0]; da = e.touches.length == 1 ? { t: e.target, x: t.clientX, y: t.clientY } : null; }, { passive: true });
  s.addEventListener('touchend', e => {
    if (!da) return; if (da.t.closest('#chiSei')) { da = null; return; } if (e.cancelable) e.preventDefault(); audio(); const { t, x, y } = da, q = e.changedTouches[0], b = t.closest('button'), r = b?.getBoundingClientRect(), m = 28; da = null;
    if (b ? q.clientX > r.left - m && q.clientX < r.right + m && q.clientY > r.top - m && q.clientY < r.bottom + m : libero(t) && Math.hypot(q.clientX - x, q.clientY - y) < m) b ? b.click() : avanti();
  }, { passive: false });
  s.addEventListener('click', e => { if (libero(e.target)) avanti(); });
}
/* prima di tutti gli altri comandi: finché si legge, la tastiera sfoglia e basta */
addEventListener('keydown', e => {
  if (pagina < 0 || e.ctrlKey || e.metaKey || e.altKey || e.code == 'Tab' || /^F\d/.test(e.code)) return; e.stopImmediatePropagation(); audio();
  const preme = e.code == 'Enter' || e.code == 'NumpadEnter' || e.code == 'Space'; if (preme && !e.repeat && document.activeElement?.tagName == 'BUTTON' && document.activeElement != $('avanti')) return;
  e.preventDefault(); if (e.repeat) return; if (preme || e.code == 'ArrowRight') avanti(); else if (e.code == 'ArrowLeft') indietro(); else if (e.code == 'Escape') chiudiStoria();
}, true);
