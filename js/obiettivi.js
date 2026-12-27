// Gli obiettivi: le tappe della storia, la striscia in alto che dice che cosa fare e la freccia che porta nel punto giusto

const minuscola = s => s[0].toLowerCase() + s.slice(1), pari = (x, z, h = 2.4) => ({ x, y: NIV.terra(x, z) + h, z });
const suiFuochi = FUOCHI.map(f => pari(f.x, f.z)), suiFari = FARI.map(f => pari(f.x, f.z)), cittadella = pari(0, -134), suVarga = pari(VARGA.x, VARGA.z);
/* il più vicino all'esploratrice fra quelli che vanno bene. Si chiede a ogni fotogramma: non crea liste nuove */
function piuVicino(l, si) { let m = null, r = 1e9; for (let i = 0; i < l.length; i++) if (si(i)) { const d = Math.hypot(l[i].x - H.p.x, l[i].z - H.p.z); if (d < r) { r = d; m = l[i]; } } return m; }
const spento = i => !(PN.fari[i] >= 1), esca = i => FUOCHI[i].arena && !(FUOCHI[i].pausa > 0), inCarica = () => { for (const k of PN.fari) if (k > 0 && k < 1) return true; return false; };

/* ---------- le tappe ----------
   testo: che cosa fare, può cambiare mentre si gioca   fatto: compiuta   meta: il punto a cui porta la freccia, per ora solo su Nivalis   dice: due parole sulla freccia al posto dei metri */
const TAPPE = [
  { testo: 'Attraversa il lago di acido saltando sulle colonne', fatto: () => H.relic || H.p.z < -36 },
  { testo: 'Raggiungi la luce in fondo alla grotta', fatto: () => H.relic },
  { testo: 'Brucia la membrana sulla parete sinistra ed esplora la cripta', fatto: () => H.rampino },
  { testo: 'Raggiungi con il rampino la galleria in alto a destra', fatto: () => H.tuta },
  { testo: 'Con la tuta scendi nel lago e cerca il passaggio a sinistra', fatto: () => H.celle > 0 },
  { testo: 'Brucia la grande membrana in fondo alla grotta', fatto: () => H.open > 0 },
  { testo: 'Batti la Matriarca: colpisci l’occhio quando si apre', fatto: () => Q.won },
  { testo: 'Ascolta il segnale in fondo alla sala della Matriarca', fatto: () => AV.note.has(6) },
  { testo: 'Attraversa il portale e segui Varga', fatto: () => false },
];
const TAPPE2 = [
  { testo: 'Il freddo ti consuma: raggiungi il primo braciere', fatto: () => PN.fuochi[0], meta: () => suiFuochi[0] },
  { testo: 'Attraversa il crepaccio saltando sui pilastri', fatto: () => H.p.z < -60 || PN.fuochi[2], meta: () => suiFuochi[2] },
  { testo: () => inCarica() ? 'Resta nel cerchio finché il faro non si accende' : `Accendi i tre fari e il muro cadrà (${fariAccesi()} su 3)`, fatto: () => PN.aperto, meta: () => piuVicino(suiFari, spento) },
  { testo: 'Oltre il muro di ghiaccio, raggiungi la cittadella', fatto: () => !!PN.capo || PN.vinto, meta: () => cittadella },
  { testo: 'Attira il Guardiano vicino a un braciere acceso, poi colpiscilo', fatto: () => PN.vinto, meta: () => PN.capo && !(PN.capo.sciolto > 0) ? piuVicino(suiFuochi, esca) : null, dice: 'Attiralo qui' },
  { testo: 'Raggiungi Varga, accanto al Cuore', fatto: () => PN.finita, meta: () => suVarga },
];
/* la prossima tappa: quella dopo l'ultima compiuta, così chi salta un pezzo non torna indietro */
function tappa() { const l = mondo > 1 ? TAPPE2 : TAPPE; let n = 0; for (let i = 0; i < l.length; i++) if (l[i].fatto()) n = i + 1; return l[n]; }

/* la striscia sta dove compaiono i messaggi e lascia loro il posto */
function mostraMeta() {
  const c = view == 'colony', q = c && missione(), t = oppure(tappa()?.testo) || '', s = q ? `${q.testo} (${premioDi(q)})` : t; $('obiettivo').textContent = (q ? `Missione della colonia: ${q.testo}. ` : '') + (t ? `Obiettivo: ${t}.` : ''); $('meta').hidden = !s || insegna() || !$('msg').hidden || !$('alarm').hidden || !$('boss').hidden || c && (!!C.plan || !!scelto && innerHeight < 480 || passo < PASSI.length); if ($('meta').textContent != s) $('meta').textContent = s;
}

/* ---------- la freccia ----------
   quella della guida sta sopra il ragno o la colonna, quella delle tappe sul punto da raggiungere e dice i metri. Mai due insieme */
const SG = { x: 0, y: 0, z: 0, m: 0, dice: '', scritto: '' }, doveS = V(0, 0, 0);                  // m: metri che restano   scritto: ciò che si legge adesso sulla freccia
function segnaposto() {
  const t = mondo > 1 && tappa(), g = t && t.meta?.(); if (!g) return null; const s = SG; s.x = g.x; s.y = g.y; s.z = g.z; s.m = Math.hypot(g.x - H.p.x, g.z - H.p.z); s.dice = t.dice || ''; return s.dice || s.m > 3 ? s : null;
}
/* se il punto è fuori dallo schermo la freccia sta di lato e dice da che parte girarsi. Quella delle tappe resta lontana dai comandi e non copre il mirino */
function segnala() {
  const e = $('segno'), l = insegna() && !(GU.fatta > 0) && !H.down && LEZIONI[GU.passo].qui?.(), s = !l && view == 'cave' && !(H.down > 0) && segnaposto(), q = l || s; if (e.hidden == !!q) e.hidden = !q; if (!q) return;
  const W = innerWidth, A = innerHeight, m = q == s, bordo = !m ? 30 : coarse && W > A ? 165 : 60, alto = !m ? 70 : A < 481 ? 142 : W < 701 ? 266 : 190, davanti = doveS.copy(q).applyMatrix4(cam.matrixWorldInverse).z < -.1, destra = doveS.x > 0; doveS.copy(q).project(cam); let x = (doveS.x + 1) / 2 * W, y = (1 - doveS.y) / 2 * A;
  const lato = !davanti || x < bordo || x > W - bordo, sopra = !lato && y < 40; if (lato) { const k = m ? bordo : 76; x = destra ? W - k : k; y = m ? Math.max(alto, A * .46) : A * .5 + 20; } else y = sopra ? m ? alto : 110 : clamp(y, alto, m ? Math.max(alto, A * .62) : A - 40);
  if (m && !lato && Math.abs(x - W / 2) < 34 && y > A / 2 - 22 && y < A / 2 + 48) y = A / 2 - 22;
  e.classList.toggle('meta', m); e.classList.toggle('lato', lato); e.classList.toggle('destra', lato && destra); e.classList.toggle('sopra', sopra); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  if (!m) return; const t = s.dice || `${Math.round(s.m)} m`; if (t != s.scritto) $('metri').textContent = s.scritto = t;
  /* la scritta sta dalla parte opposta al mirino, se c'è posto */
  const largo = s.dice ? 124 : 80, orlo = bordo > 100 ? 142 : 0, fuori = Math.abs(x - W / 2) < 100 && !lato; let sinistra = fuori ? x < W / 2 : x > W / 2; if (x - largo < orlo) sinistra = false; if (x + largo > W - orlo) sinistra = true; e.classList.toggle('oltre', sinistra);
}
