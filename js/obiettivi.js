// Gli obiettivi incrociati: ciò che si trova nelle caverne fa crescere la colonia, ciò che si costruisce sopra apre la strada sotto

/* ---------- i materiali ----------
   edificio e livello che li richiede: l'hai trovato?, due parole per il pulsante, dove cercarlo */
const MATERIALI = {
  hub2: [() => H.rampino, 'serve la lega', 'Per il Nucleo al livello 2 serve la lega dei Primi: è nella cripta, dietro la membrana a sinistra della reliquia.'],
  hub3: [() => H.stivali, 'serve il sigillo', 'Per il Nucleo al livello 3 serve il sigillo dei Primi: è in fondo alla necropoli, dietro la prima membrana a sinistra.'],
  barracks3: [() => H.spore, 'servono le fibre', 'Per la Caserma al livello 3 servono fibre vive: sono in fondo alla foresta di funghi, la prima apertura a destra.'],
  gelo1: [() => H.strappata || H.tuta, 'serve il cristallo', 'Per il Pilone serve un cristallo gelido: è nella galleria in alto a destra, oltre il lago.'],
  mortaio1: [() => H.celle > 0, 'serve il veleno', 'Per il Mortaio serve il veleno che sta sotto il lago acido, in fondo al passaggio a sinistra.'],
};
const materiale = (k, l) => { const m = MATERIALI[k + l]; return m && !m[0]() ? [m[1], m[2]] : null; };   // quello che manca, oppure niente
const DOTE = 100;                                                                                // cristalli che si trovano accanto alla lega

/* ciò che c'è sotto e ciò che c'è sopra si completano: quando le due metà ci sono entrambe succede qualcosa. Restituisce che cosa dire */
const infermeria = () => sites.find(s => s.kind == 'infermeria');
function intreccia() {
  if (H.rampino && !H.corrente && livNucleo() > 1) { H.corrente = true; mostraStanze(); trillo(); return 'La corrente arriva fino alle caverne: gli anelli del rampino si sono accesi.'; }
  if (H.strappata && view == 'colony' && sites.some(s => s.kind == 'infermeria' && s.k >= 1)) { H.strappata = false; H.tuta = true; veste(); trillo(); return 'L’infermeria ha ricucito la tuta: ora puoi camminare dentro il lago di acido.'; }
  if (mondo > 1 && !PN.onda && livelloDi('radar') > 1) { PN.onda = true; trillo(); return PN.aperto ? '' : 'Il radar ha trovato la frequenza dei fari: ora si accendono in un attimo e da più lontano.'; }
  return '';
}
const trillo = () => [523, 784, 1047].forEach((f, i) => setTimeout(() => tone(.6, .12, f, f, 'sine'), i * 130));
/* il raggio orbitale puntato sul pozzo arriva fino alla grande membrana, se la reliquia è accesa */
function nelPozzo() {
  if (mondo > 1 || H.open || !terraMia()) return; if (!H.caldo) { if (view == 'colony') annuncia('Il raggio scende nel pozzo e si spegne nel lago: prima serve la reliquia accesa.', 6); return; }
  H.open = .01; annuncia('Il raggio è sceso nel pozzo e la grande membrana brucia. La Matriarca ora sa che ci sei.', 8); salva();
}

/* ---------- le tappe della storia ----------
   dove: l'ambiente in cui si compie   testo: che cosa fare, detto lì   via: la stessa cosa detta dall'altro ambiente   fatto: compiuta
   meta: il punto delle caverne a cui porta il segnaposto   casella, sito: il pulsante o l'edificio da toccare nella colonia   dice: due parole sulla freccia al posto dei metri   costo, per: cristalli che servono, e per che cosa   come: la missione che chiede la stessa cosa   arrivo: la frase con cui le caverne accolgono chi scende */
const punto = (x, y, z, q = null) => ({ x, y, z, q }), sulDono = STANZE.map(q => punto(q.dono.x, q.dono.y + 1.3, q.dono.z, q)), sullaCassa = CASSE.map(c => punto(c.x, c.y + 1.2, c.z, STANZE[c.stanza])), pari = (x, z, h = 2) => punto(x, NIV.terra(x, z) + h, z);
const altarino = punto(0, 2.8, -47), oltre = punto(0, 2.7, DOOR - 3.5), inFondo = [punto(0, 2.4, -92), punto(0, 2.8, -100)], anelloFuori = punto(ANELLI[2].x, ANELLI[2].y, ANELLI[2].z), anelloDentro = punto(ANELLI[3].x, ANELLI[3].y, ANELLI[3].z, STANZE[1]);
/* il più vicino all'esploratrice fra quelli che vanno bene. Si chiede a ogni fotogramma: non crea liste nuove */
function piuVicino(l, si) { let m = null, r = 1e9; for (let i = 0; i < l.length; i++) if (si(i)) { const d = Math.hypot(l[i].x - H.p.x, l[i].z - H.p.z); if (d < r) { r = d; m = l[i]; } } return m; }
const TAPPE = [
  { id: 'lago', dove: 'cave', testo: 'Attraversa il lago di acido saltando sulle colonne', fatto: () => H.relic || H.p.z < -36, meta: () => altarino, arrivo: 'Supera l’acido e raggiungi la reliquia. Guarda anche il soffitto.' },
  { id: 'reliquia', dove: 'cave', testo: 'Prendi la reliquia: è la luce in fondo alla grotta', fatto: () => H.relic, meta: () => altarino },
  { id: 'epoca', dove: 'colony', testo: 'Tocca Epoca e scegli una via: la reliquia si accenderà', via: 'Porta la reliquia alla colonia: lì si può accendere', fatto: () => H.caldo, casella: 'evo' },
  { id: 'cripta', dove: 'cave', testo: 'Brucia la membrana sulla parete sinistra ed esplora la cripta', fatto: () => H.rampino, meta: () => sulDono[0], arrivo: 'Il tuo raggio ora brucia. Comincia dalla membrana sulla parete sinistra.' },
  { id: 'nucleo', dove: 'colony', come: 'nucleo2', testo: 'Tocca il Nucleo e portalo al livello 2: darà corrente agli anelli', via: 'Porta la lega dei Primi al Nucleo: darà corrente agli anelli', fatto: () => H.corrente, sito: () => sites[0], costo: () => EDIFICI.hub.costo[1], per: 'il Nucleo' },
  { id: 'galleria', dove: 'cave', testo: 'Gli anelli sono accesi: sali con il rampino nella galleria a destra', fatto: () => H.strappata || H.tuta, meta: () => H.q == STANZE[1] ? anelloDentro : anelloFuori, arrivo: 'Gli anelli del rampino si sono accesi. Il primo è in alto a destra, verso il lago.' },
  { id: 'infermeria', dove: 'colony', come: 'infermeria', testo: () => infermeria() ? 'L’infermeria sta ricucendo la tuta' : 'Costruisci un’infermeria: ricucirà la tuta strappata', via: () => infermeria() ? 'Porta la tuta strappata all’infermeria della colonia' : 'La tuta è strappata: nella colonia costruisci un’infermeria', fatto: () => H.tuta, casella: () => infermeria() ? '' : 'bIn', costo: () => infermeria() ? 0 : EDIFICI.infermeria.costo[0], per: 'l’infermeria' },
  { id: 'fondo', dove: 'cave', testo: 'Con la tuta scendi nel lago e cerca il passaggio a sinistra', fatto: () => H.celle > 0, meta: () => sulDono[2], arrivo: 'La tuta è ricucita: ora l’acido del lago non ti ferma più.' },
  { id: 'pozzo', dove: 'colony', come: 'raggio', testo: () => livNucleo() < 2 ? 'Porta il Nucleo al livello 2: serve il raggio orbitale' : PO.orbita > 0 ? `Il raggio orbitale è pronto fra ${Math.ceil(PO.orbita)} secondi: puntalo sul pozzo` : 'Punta il raggio orbitale sul pozzo: brucerà la grande membrana', via: 'Dalla colonia, punta il raggio orbitale sul pozzo: brucerà la grande membrana', fatto: () => H.open > 0, casella: () => livNucleo() > 1 ? 'porbita' : '', sito: () => livNucleo() > 1 ? shaft : sites[0], costo: () => livNucleo() > 1 ? 0 : EDIFICI.hub.costo[1], per: 'il Nucleo' },
  { id: 'matriarca', dove: 'cave', testo: 'Batti la Matriarca: colpisci l’occhio quando si apre', fatto: () => Q.won, meta: () => H.p.z < DOOR - 3 ? null : oltre, arrivo: () => Q.on ? 'La Matriarca non se n’è andata.' : 'La Matriarca ti aspetta oltre la membrana.' },
  { id: 'segnale', dove: 'cave', testo: 'Ascolta il segnale in fondo alla sala della Matriarca', fatto: () => AV.note.has(6), meta: () => inFondo[0], arrivo: 'La grotta è silenziosa.' },
  { id: 'portale', dove: 'cave', testo: 'Attraversa il portale e segui Varga', fatto: () => false, meta: () => inFondo[1], arrivo: 'La grotta è silenziosa.' },
];
const suiFuochi = FUOCHI.map(f => pari(f.x, f.z, 2.4)), suiFari = FARI.map(f => pari(f.x, f.z, 3)), cittadella = pari(0, -134), suVarga = pari(VARGA.x, VARGA.z, 2.4), spento = i => !(PN.fari[i] >= 1), esca = i => FUOCHI[i].arena && !(FUOCHI[i].pausa > 0), inCarica = () => { for (const k of PN.fari) if (k > 0 && k < 1) return true; return false; };
const TAPPE2 = [
  { id: 'braciere', dove: 'cave', testo: 'Il freddo ti consuma: raggiungi il primo braciere', fatto: () => PN.fuochi[0], meta: () => suiFuochi[0], arrivo: 'Il freddo non aspetta: resta vicino ai fuochi.' },
  { id: 'crepaccio', dove: 'cave', testo: 'Attraversa il crepaccio saltando sui pilastri', fatto: () => H.p.z < -60 || PN.fuochi[2], meta: () => suiFuochi[2], arrivo: 'Il freddo non aspetta: resta vicino ai fuochi.' },
  { id: 'fari', dove: 'cave', testo: () => inCarica() ? 'Resta nel cerchio finché il faro non si accende' : `Accendi i tre fari e il muro cadrà (${fariAccesi()} su 3)`, fatto: () => PN.aperto, meta: () => piuVicino(suiFari, spento), arrivo: 'Il muro cade quando i tre fari sono accesi: entra nel cerchio di luce accanto a ognuno.' },
  { id: 'cittadella', dove: 'cave', testo: 'Oltre il muro di ghiaccio, raggiungi la cittadella', fatto: () => !!PN.capo || PN.vinto, meta: () => cittadella, arrivo: 'Il freddo non aspetta: resta vicino ai fuochi.' },
  { id: 'guardiano', dove: 'cave', testo: 'Attira il Guardiano vicino a un braciere acceso, poi colpiscilo', fatto: () => PN.vinto, meta: () => PN.capo && !(PN.capo.sciolto > 0) ? piuVicino(suiFuochi, esca) : null, dice: 'Attiralo qui' },
  { id: 'varga', dove: 'cave', testo: 'Raggiungi Varga, accanto al Cuore', fatto: () => PN.finita, meta: () => suVarga },
];
/* la prossima tappa: quella dopo l'ultima compiuta, così chi salta un pezzo non torna indietro */
function tappa() { const l = mondo > 1 ? TAPPE2 : TAPPE; let n = 0; for (let i = 0; i < l.length; i++) if (l[i].fatto()) n = i + 1; while (n < l.length && l[n].fatto()) n++; return l[n]; }

/* ---------- mentre mancano i cristalli ----------
   le casse di Varga ne contengono, e nelle due grandi caverne c'è altro da trovare */
const POCO = 40;                                                                                 // se ne mancano così pochi arrivano nel tempo di salire
const piena3 = i => CASSE[i].stanza == 3 && !PA.casse.has(i), piena4 = i => CASSE[i].stanza == 4 && !PA.casse.has(i);
const RIPIEGHI = [{ n: 3, cassa: piena3, testo: 'cerca le casse di Varga nella foresta, la prima apertura a destra', si: () => true }, { n: 4, cassa: piena4, testo: 'cerca le casse di Varga nella necropoli, dietro la prima membrana a sinistra', si: () => H.caldo }];
const inPiu = r => piuVicino(sullaCassa, r.cassa) || (preso(r.n) ? null : sulDono[r.n]), offre = r => r.si() && !!inPiu(r), ripiego = () => mondo > 1 ? undefined : RIPIEGHI.find(offre);

/* ---------- che cosa fare adesso ----------
   qui, la: le due righe della striscia   t, m: la tappa o la missione da indicare in questo ambiente   chiama: è ora di passare dall'altra parte */
const ORA = { qui: '', la: '', t: null, m: null, chiama: false }, OB = { id: '', chiama: 0, zitto: 0, basso: 0, alto: 130 };   // id: la tappa di prima   chiama: secondi per cui il pulsante richiama sotto   zitto: secondi per cui le missioni aspettano, c'è un messaggio importante   alto, basso: fra dove e dove si vede la scena della colonia, sotto la striscia e sopra il pannello
const minuscola = s => s[0].toLowerCase() + s.slice(1), mancano = n => n == 1 ? 'manca un cristallo' : `mancano ${n} cristalli`, conPremio = m => `${m.testo} (${premioDi(m)})`, corti = t => Math.max(0, Math.ceil((t?.costo?.() || 0) - C.ore));
function compito() {
  const o = ORA, t = tappa(), qui = t?.dove == view, n = corti(t); o.t = o.m = null; o.qui = o.la = ''; o.chiama = false;
  if (SF.on) { o.qui = `Ondata ${Math.max(1, SF.n)}, ${migliaia(SF.punti)} punti`; o.la = perSerie() > 1 ? `Serie di ${SF.serie}: ogni ragno vale ${perSerie()} volte` : ''; return; }
  if (view == 'cave') {
    if (qui) { o.t = t; o.qui = oppure(t.testo); } else if (t) { const r = n > POCO && ripiego(); if (r) o.qui = `Per ${t.per} ${mancano(n)}. Intanto ${r.testo}`; else { o.qui = oppure(t.via); o.chiama = true; } }
    return;
  }
  const m = missione(qui ? t.come : ''), sotto = mondo > 1 ? 'su Nivalis' : 'nelle caverne';
  if (qui && !(n && m)) o.t = t; else o.m = m || null;
  if (qui) { o.qui = oppure(t.testo) + (n ? ` (${mancano(n)})` : ''); if (n && m) o.la = `Intanto: ${minuscola(conPremio(m))}`; }
  else if (m) { o.qui = conPremio(m); if (t) o.la = `${sotto[0].toUpperCase()}${sotto.slice(1)}: ${minuscola(oppure(t.testo))}`; o.chiama = OB.chiama > 0 && !imparaBase(); }
  else if (t) { o.qui = `${mondo > 1 ? 'Torna' : 'Scendi'} ${sotto}: ${minuscola(oppure(t.testo))}`; o.chiama = !imparaBase(); }
}
const casellaOra = () => oppure((ORA.t || ORA.m)?.casella) || '', sitoOra = () => (ORA.t || ORA.m)?.sito?.() || null;   // nella colonia: il pulsante che pulsa, l'edificio sotto la freccia
/* i due ambienti insieme, per il menu di pausa */
function riepilogo() {
  const t = tappa(), sopra = t?.dove == 'colony', m = !sopra && missione(), l = []; if (t && !sopra) l.push(`${mondo > 1 ? 'Su Nivalis' : 'Nelle caverne'}: ${minuscola(oppure(t.testo))}.`); if (sopra) l.push(`Nella colonia: ${minuscola(oppure(t.testo))}.`); else if (m) l.push(`Nella colonia: ${minuscola(conPremio(m))}.`); return l.join('\n');
}
/* la frase che accoglie chi cambia ambiente: niente se la cosa da fare è qui e la striscia la dice già */
function benvenuta(sotto) {
  const t = tappa(), qui = t?.dove == 'colony'; if (sotto) return oppure(t ? t.arrivo : 'Nivalis è silenziosa.') || '';
  return Q.won ? qui ? '' : 'Lo sciame si è spento. La colonia può crescere in pace.' : resoconto() || (qui ? '' : coarse ? 'Trascina il dito per spostare la vista.' : 'Clicca il terreno per mandarci la squadra. WASD sposta la vista, la rotella la avvicina.');
}
/* un messaggio che le missioni non devono coprire */
function annuncia(s, t = 7) { say(s, t); OB.zitto = t; }
function stepObiettivi(dt) {
  const s = intreccia(); if (s) annuncia(s, 8); OB.zitto = Math.max(0, OB.zitto - dt); if (!imparaBase()) OB.chiama = Math.max(0, OB.chiama - dt);
  const t = tappa(), id = t?.id || ''; if (id == OB.id) return; if (OB.id && view == 'colony' && t?.dove == 'cave') OB.chiama = 15; OB.id = id;
}
const resetObiettivi = () => Object.assign(OB, { id: '', chiama: 0, zitto: 0 });
/* la striscia sta dove compaiono i messaggi e lascia loro il posto */
function mostraMeta() {
  const c = view == 'colony', o = ORA; $('meta').hidden = !o.qui || insegna() || !$('msg').hidden || !$('alarm').hidden || !$('boss').hidden || c && (!!C.plan || !!scelto && innerHeight < 480 || imparaBase());
  scrivi($('metaQui'), o.qui); scrivi($('metaLa'), o.la); $('metaLa').hidden = !o.la; if (c) { OB.basso = $('sotto').getBoundingClientRect().top - 8; OB.alto = Math.max(130, $('meta').getBoundingClientRect().bottom + 48); }
}

/* ---------- il segnaposto delle caverne ----------
   il prossimo punto verso la meta: per entrare in una stanza o uscirne si passa dall'imbocco. m: metri di strada che restano */
const SG = { x: 0, y: 0, z: 0, m: 0, dice: '', scritto: '' }, doveS = V(0, 0, 0), doveE = V(0, 0, 0);   // scritto: ciò che si legge adesso sulla freccia
/* si passa dall'imbocco della stanza q, u metri dentro */
function passaDa(q, u) { const s = SG, x = q.s * (q.x0 + u); s.m += Math.hypot(s.x - x, s.z - q.z0); s.x = x; s.y = q.base + 2.2; s.z = q.z0; }
function segnaposto() {
  if (SF.on) return null; const t = tappa(), r = t?.dove == 'colony' && corti(t) > POCO && ripiego(), g = t?.dove == 'cave' ? t.meta() : r ? inPiu(r) : null; if (!g) return null;
  const a = mondo > 1 ? null : H.q, b = g.q, s = SG; s.x = g.x; s.y = g.y; s.z = g.z; s.m = 0; s.dice = t.dice || ''; if (b && a != b) passaDa(b, b.porta < .6 ? 0 : 1.2); if (a && a != b) passaDa(a, -1.2);
  s.m += Math.hypot(s.x - H.p.x, s.z - H.p.z); return s;
}

/* ---------- il segno sulla scena ----------
   la freccia della guida e quella della colonia stanno sopra la cosa da toccare, quella delle tappe sul punto da raggiungere e dice i metri. Mai due insieme.
   Se il punto è fuori dallo schermo la freccia sta di lato e dice da che parte girarsi. Quella delle tappe resta lontana dai comandi e non copre il mirino */
function segnala() {
  const e = $('segno'), c = view == 'colony', l = insegna() && !(GU.fatta > 0) && !H.down && LEZIONI[GU.passo].qui?.(), s = !c && !l && !impara() && !(H.down > 0) && ($('boss').hidden || mondo > 1) && segnaposto(), k = c && !C.plan && !scelto && !imparaBase() && sitoOra();
  const q = l || s && (s.dice || s.m > 3) && s || k && doveE.set(k.x, k == shaft ? 2.6 : EDIFICI[k.kind].alto, k.z); if (e.hidden == !!q) e.hidden = !q; if (!q) return;
  const W = innerWidth, A = innerHeight, m = q == s, bordo = !m ? 30 : coarse && W > A ? 165 : 60, alto = !m ? c ? OB.alto : 70 : A < 481 ? 142 : W < 701 ? VOCE.t > 0 ? 330 : 266 : 190, davanti = doveS.copy(q).applyMatrix4(cam.matrixWorldInverse).z < -.1, destra = doveS.x > 0; doveS.copy(q).project(cam); let x = (doveS.x + 1) / 2 * W, y = (1 - doveS.y) / 2 * A;
  const lato = !davanti || x < bordo || x > W - bordo, sopra = !lato && y < (c ? OB.alto : 40), fondo = c ? OB.basso || A - 40 : A - 40; if (lato) { const o = m ? bordo : 76; x = destra ? W - o : o; y = m ? Math.max(alto, A * .46) : c ? clamp(y, alto, fondo) : A * .5 + 20; } else y = sopra ? m ? alto : c ? Math.max(alto, y + 70) : 110 : clamp(y - (k ? 26 : 0), alto, m ? Math.max(alto, A * .62) : fondo);
  if (m && !lato && Math.abs(x - W / 2) < 34 && y > A / 2 - 22 && y < A / 2 + 48) y = A / 2 - 22;
  e.classList.toggle('meta', m); e.classList.toggle('lato', lato); e.classList.toggle('destra', lato && destra); e.classList.toggle('sopra', sopra); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  if (!m) return; const t = s.dice || `${Math.round(s.m)} m`; if (t != s.scritto) $('metri').textContent = s.scritto = t;
  /* la scritta sta dalla parte opposta al mirino, se c'è posto */
  const largo = s.dice ? 124 : 80, orlo = bordo > 100 ? 142 : 0, fuori2 = Math.abs(x - W / 2) < 100 && !lato; let sinistra = fuori2 ? x < W / 2 : x > W / 2; if (x - largo < orlo) sinistra = false; if (x + largo > W - orlo) sinistra = true; e.classList.toggle('oltre', sinistra);
}
