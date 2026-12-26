// L'avventura: obiettivi, messaggi della comandante Varga sparsi nelle caverne, diario

/* la prossima tappa: quella dopo l'ultima compiuta, così chi salta un pezzo non torna indietro */
const TAPPE = [
  ['Attraversa il lago di acido saltando sulle colonne', () => H.relic || H.p.z < -36],
  ['Raggiungi la luce in fondo alla grotta', () => H.relic],
  ['Brucia la membrana sulla parete sinistra ed esplora la cripta', () => H.rampino],
  ['Raggiungi con il rampino la galleria in alto a destra', () => H.tuta],
  ['Con la tuta scendi nel lago e cerca il passaggio a sinistra', () => H.celle > 0],
  ['Brucia la grande membrana in fondo alla grotta', () => H.open > 0],
  ['Batti la Matriarca: colpisci l’occhio quando si apre', () => Q.won],
  ['Ascolta il segnale in fondo alla sala della Matriarca', () => AV.note.has(6)],
  ['Attraversa il portale e segui Varga', () => false],
];
const tappa = () => { let n = 0; const l = mondo > 1 ? TAPPE2 : TAPPE; l.forEach(([, f], i) => { if (f()) n = i + 1; }); return l[n]?.[0] || ''; };

/* x, z nella grotta, oppure stanza con u (metri dall'imbocco) e d (di lato). se: compare solo quando è vero */
const MESSAGGI = [
  { x: 4.2, z: -9.5, titolo: 'Giorno 1', testo: 'Qui Varga. Il pozzo è scavato da mani, non da artigli. Chi l’ha costruito voleva che qualcuno scendesse.' },
  { x: -4.6, z: -38.6, titolo: 'Giorno 2', testo: 'Renzi dice che il lago non è naturale: è un fossato. Serve a tenere fuori noi, oppure a tenere dentro qualcosa.' },
  { x: 4.6, z: -50.5, titolo: 'Giorno 3', testo: 'Ho toccato la luce e ho visto i Primi. Il loro mondo gelava. Per sopravvivere hanno cambiato corpo.' },
  { stanza: 0, u: 6, d: 2, titolo: 'Giorno 4', testo: 'Renzi non risponde più. Nella cripta ci sono tute vuote, antichissime. Lo sciame non ha ucciso i Primi. Lo sciame sono i Primi.' },
  { stanza: 1, u: 7, d: -2, titolo: 'Giorno 5', testo: 'Da quassù si vede il disegno. Le gallerie sono una serratura e la Matriarca ci dorme sopra: sorveglia un portale.' },
  { stanza: 2, u: 15, d: 0, titolo: 'Giorno 6', testo: 'La tuta regge. Se mi stai ascoltando, batti la Matriarca e seguimi. Io ho trovato una fessura e passo adesso.' },
  { x: 0, z: -92, se: () => Q.won, titolo: 'Segnale in arrivo', testo: 'Qui Varga. Sono viva, sono dall’altra parte. È il mondo dei Primi: tutto ghiaccio, e una luce che si accende ogni notte. Non sono sola.' },
  { mondo: 2, x: -6, z: -13, titolo: 'Giorno 7', testo: 'Qui il freddo uccide in meno di un minuto. I bracieri dei Primi funzionano ancora: avvicinati e si accendono. Vai da un fuoco all’altro.' },
  { mondo: 2, x: -7, z: -66, titolo: 'Giorno 9', testo: 'Alcuni Primi rimasero qui e costruirono tre fari, per richiamare chi era partito dentro un corpo nuovo. Nessuno è mai tornato.' },
  { mondo: 2, x: 9, z: -106, titolo: 'Giorno 12', testo: 'Ho trovato Renzi. Lo sciame lo ha cambiato, ma mi ha riconosciuta. Dentro quelle creature c’è ancora qualcuno.' },
  { mondo: 2, x: 6, z: -143, titolo: 'Giorno 15', testo: 'Il Guardiano protegge il Cuore, la macchina che trasforma. Il suo ghiaccio cede solo quando atterra vicino a un braciere acceso.' },
  { stanza: 3, u: 31, d: 3, titolo: 'Renzi, giorno 2', testo: 'Questi funghi sono piantati in file. Era un campo. I Primi coltivavano, mangiavano, avevano paura come noi.' },
  { stanza: 4, u: 28, d: -3, titolo: 'Renzi, giorno 3', testo: 'Ogni tomba è vuota e porta lo stesso segno: una figura in piedi, poi una con otto zampe. Non li hanno sepolti. Sono usciti.' },
];
const TAPPE2 = [
  ['Il freddo ti consuma: raggiungi il primo braciere', () => PN.fuochi[0]],
  ['Attraversa il crepaccio saltando sui pilastri', () => H.p.z < -60 || PN.fuochi[2]],
  ['Accendi i tre fari dei Primi', () => PN.aperto],
  ['Oltre il muro di ghiaccio, raggiungi la cittadella', () => !!PN.capo || PN.vinto],
  ['Attira il Guardiano vicino a un braciere acceso, poi colpiscilo', () => PN.vinto],
  ['Raggiungi Varga, accanto al Cuore', () => PN.finita],
];
const AV = { note: new Set() }, PREMIO_NOTA = 6;
for (const m of MESSAGGI) {
  mondo = m.mondo || 1;
  if (m.stanza !== undefined) [m.x, m.z] = posto(STANZE[m.stanza], m.u, m.d);
  const g = m.g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(COL.ice).multiplyScalar(1.6), transparent: true, opacity: .5, depthWrite: false, blending: 2 })); g.position.set(m.x, floorH(m.x, m.z) + .75, m.z); g.visible = false; cave.add(g);
  add(g, G.box(.34, .22, .16), M.cobalt); add(g, G.box(.2, .07, .02), M.ice, 0, .02, .085); add(g, G.cyl(.012, .012, .34, 6), M.bone, .13, .24, 0); s.scale.set(1.5, 1.5, 1); g.add(s);
}
mondo = 1;
const nota = (m, i) => (m.mondo || 1) == mondo && !AV.note.has(i) && (!m.se || m.se());
function stepAvventura(dt, t) {
  MESSAGGI.forEach((m, i) => {
    const si = m.g.visible = nota(m, i); if (!si) return; m.g.rotation.y = t * .8; m.g.position.y = floorH(m.x, m.z) + .8 + Math.sin(t * 1.7 + i) * .08;
    if (H.down > 0 || Math.hypot(H.p.x - m.x, H.p.z - m.z) > 1.5 || Math.abs(H.p.y - m.g.position.y) > 2) return;
    AV.note.add(i); m.g.visible = false; guadagna(PREMIO_NOTA, true); [880, 660, 990].forEach((f, k) => setTimeout(() => tone(.16, .1, f, f, 'square'), k * 110)); noise(.7, .12, 2600, 1800, 4); burst(cave, m.g.position, { n: 14, c: COL.ice, k: 3, sp: 3, up: 3, size: .05, life: .6, g: 5 });
    say(`${m.titolo}. ${m.testo}`, 13); scriviDiario(); salva();
  });
}
function resetAvventura(note) { AV.note.clear(); if (Array.isArray(note)) for (const i of note) if (MESSAGGI[i]) AV.note.add(i); scriviDiario(); }

/* ---------- diario nel menu di pausa ---------- */
function scriviDiario() {
  $('apriDiario').textContent = `Diario di Varga: ${AV.note.size} messaggi su ${MESSAGGI.length}`;
  $('diario').innerHTML = AV.note.size ? MESSAGGI.map((m, i) => AV.note.has(i) ? `<li><b>${m.titolo}</b>${m.testo}</li>` : '').join('') : '<li>Nessun messaggio, per ora. Cerca nelle caverne i registratori che brillano di azzurro.</li>';
}
$('apriDiario').onclick = () => { const d = $('diario'); d.hidden = !d.hidden; $('apriDiario').setAttribute('aria-expanded', !d.hidden); };
function mostraMeta() {   // l'obiettivo sta dove compaiono i messaggi e lascia loro il posto
  const c = view == 'colony', q = c && missione(), t = tappa(), s = q ? `${q.testo} (${premioDi(q)})` : t; $('obiettivo').textContent = (q ? `Missione della colonia: ${q.testo}. ` : '') + (t ? `Obiettivo: ${t}.` : ''); $('meta').hidden = !s || insegna() || !$('msg').hidden || !$('alarm').hidden || !$('boss').hidden || c && (!!C.plan || !!scelto && innerHeight < 480 || passo < PASSI.length); if ($('meta').textContent != s) $('meta').textContent = s;
}
