// Le missioni della colonia: una alla volta, ognuna insegna una cosa nuova e dà un premio. Qui si cambiano testi, ordine e premi

/* fatto: vero quando è compiuta, guardando lo stato della partita   casella: il pulsante da mettere in evidenza   ore, punti: premio in cristalli e in punti per l'Arsenale */
const usati = new Set(), livelloDi = k => Math.max(0, ...sites.filter(s => s.kind == k).map(s => s.liv)), quanti = k => crew.filter(u => u.tipo == k).length;
const MISSIONI = [
  { testo: 'Tocca una torretta e portala al livello 2', fatto: () => livelloDi('turret') > 1, ore: 50 },
  { testo: 'Costruisci un’infermeria: cura i feriti e ripara la colonia', fatto: () => livelloDi('infermeria') > 0, casella: 'bIn', ore: 60 },
  { testo: 'Manda la squadra nella tempesta, verso un segnale sconosciuto', fatto: () => PA.luoghi.size > 0, punti: 10 },
  { testo: 'Costruisci il radar: vedrai quali ragni arrivano', fatto: () => livelloDi('radar') > 0, casella: 'bRa', ore: 60 },
  { testo: 'Tocca il Nucleo e portalo al livello 2', fatto: () => livNucleo() > 1, ore: 100 },
  { testo: 'Usa il raggio orbitale contro un’ondata', fatto: () => usati.has('orbita'), casella: 'porbita', punti: 10 },
  { testo: 'Migliora la Caserma e addestra un medico', fatto: () => quanti('medico') > 0, casella: 'bMe', ore: 80 },
  { testo: 'Costruisci un mortaio: colpisce gruppi interi da lontano', fatto: () => livelloDi('mortaio') > 0, casella: 'bMo', ore: 80 },
  { testo: 'Arriva a 15 cristalli al secondo', fatto: () => rendita() >= 15, casella: 'bEx', punti: 15 },
  { testo: 'Addestra due camminatori', fatto: () => quanti('camminatore') > 2, casella: 'bCa', ore: 100 },
  { testo: 'Scopri tutti i segnali del deserto', fatto: () => PA.luoghi.size == LUOGHI.length, punti: 25 },
  { testo: 'Porta il Nucleo al livello 3', fatto: () => livNucleo() > 2, ore: 150, punti: 15 },
];
const MI = { n: 0, t: 0 }, missione = () => Q.won && mondo == 1 ? undefined : MISSIONI[MI.n];
const premioDi = m => [m.ore && `${m.ore} cristalli`, m.punti && `${m.punti} punti`].filter(Boolean).join(' e ');
/* si controlla due volte al secondo, anche mentre sei nelle caverne; quelle già a posto passano da sole */
function stepMissioni(dt) {
  if (passo < PASSI.length || (MI.t -= dt) > 0) return; MI.t = .5; const m = missione(); if (!m || !m.fatto()) return;
  MI.n++; C.ore += m.ore || 0; if (m.punti) guadagna(m.punti, true); if (view != 'colony') return; say(`Missione compiuta: ${premioDi(m)}.${MI.n == MISSIONI.length ? ' Le hai finite tutte.' : ''}`, 5); [523, 659, 880].forEach((f, k) => setTimeout(() => tone(.35, .1, f, f, 'triangle'), k * 110));
}
function resetMissioni(s) { MI.n = clamp(Math.floor(s?.n) || 0, 0, MISSIONI.length); MI.t = 1; usati.clear(); if (Array.isArray(s?.usati)) for (const k of s.usati) usati.add(k); }
