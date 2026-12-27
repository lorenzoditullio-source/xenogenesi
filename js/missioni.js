// Le missioni della colonia: una alla volta, ognuna insegna una cosa nuova e dà un premio. Qui si cambiano testi, ordine e premi

/* id: con questo nome si salva   fatto: vero quando è compiuta, guardando lo stato della partita   casella, sito: il pulsante da mettere in evidenza o l'edificio da toccare   puo: ciò che serve c'è; senza, si passa alla missione dopo   ore, punti: premio in cristalli e in punti per l'Arsenale */
const usati = new Set(), livelloDi = k => Math.max(0, ...sites.filter(s => s.kind == k).map(s => s.liv)), quanti = k => crew.filter(u => u.tipo == k).length;
const MISSIONI = [
  { id: 'fari', testo: 'Porta il radar al livello 2: i fari di Nivalis si accenderanno in un attimo', fatto: () => livelloDi('radar') > 1, puo: () => mondo > 1, casella: () => livelloDi('radar') ? '' : 'bRa', sito: () => sites.find(s => s.kind == 'radar'), ore: 80 },
  { id: 'torretta', testo: 'Tocca una torretta e portala al livello 2', fatto: () => livelloDi('turret') > 1, sito: () => sites.find(s => s.kind == 'turret' && s.liv < 2), ore: 50 },
  { id: 'infermeria', testo: 'Costruisci un’infermeria: cura i feriti e ripara la colonia', fatto: () => livelloDi('infermeria') > 0, casella: 'bIn', ore: 60 },
  { id: 'segnale', testo: 'Manda la squadra nella tempesta, verso un segnale sconosciuto', fatto: () => PA.luoghi.size > 0, punti: 10 },
  { id: 'radar', testo: 'Costruisci il radar: apre le spedizioni e mostra quali ragni arrivano', fatto: () => livelloDi('radar') > 0, casella: 'bRa', ore: 60 },
  { id: 'partenza', testo: 'Tocca Esplora e manda una squadra in spedizione', fatto: () => SP.partite > 0, casella: 'pSp', punti: 10 },
  { id: 'nucleo2', testo: 'Tocca il Nucleo e portalo al livello 2', fatto: () => livNucleo() > 1, puo: () => !materiale('hub', 2), sito: () => sites[0], ore: 100 },
  { id: 'raggio', testo: 'Usa il raggio orbitale contro un’ondata', fatto: () => usati.has('orbita'), puo: () => livNucleo() > 1, casella: 'porbita', punti: 10 },
  { id: 'covo', testo: `Cerca un covo nella tempesta e distruggilo: porta almeno ${COVO.pochi} soldati`, fatto: () => COVI.some(c => !c.vivo), punti: 15 },
  { id: 'medico', testo: 'Migliora la Caserma e addestra un medico', fatto: () => quanti('medico') > 0, casella: 'bMe', sito: () => livCaserma() < 2 && sites[1], ore: 80 },
  { id: 'mortaio', testo: 'Costruisci un mortaio: colpisce gruppi interi da lontano', fatto: () => livelloDi('mortaio') > 0, puo: () => !materiale('mortaio', 1), casella: 'bMo', ore: 80 },
  { id: 'reperto', testo: 'Riporta alla base un reperto da una spedizione', fatto: () => SP.reperti.size > 0, casella: 'pSp', ore: 100 },
  { id: 'rendita', testo: 'Arriva a 15 cristalli al secondo', fatto: () => rendita() >= 15, casella: 'bEx', punti: 15 },
  { id: 'camminatori', testo: 'Addestra due camminatori', fatto: () => quanti('camminatore') > 2, casella: 'bCa', ore: 100 },
  { id: 'segnali', testo: 'Scopri tutti i segnali del deserto', fatto: () => PA.luoghi.size == LUOGHI.length, punti: 25 },
  { id: 'covi', testo: 'Distruggi tutti i covi', fatto: () => COVI.every(c => !c.vivo), punti: 30 },
  { id: 'nucleo3', testo: 'Porta il Nucleo al livello 3', fatto: () => livNucleo() > 2, puo: () => !materiale('hub', 3), sito: () => sites[0], ore: 150, punti: 15 },
  { id: 'reperti', testo: 'Trova tutti e sei i reperti', fatto: () => SP.reperti.size == Object.keys(REPERTI).length, casella: 'pSp', ore: 300, punti: 40 },
];
const MI = { fatte: new Set(), t: 0 }, missione = tranne => Q.won && mondo == 1 ? undefined : MISSIONI.find(m => !MI.fatte.has(m.id) && m.id != tranne && (!m.puo || m.puo() || m.fatto()));   // tranne: quella che la storia chiede già
const premioDi = m => [m.ore && `${m.ore} cristalli`, m.punti && `${m.punti} punti`].filter(Boolean).join(' e ');
/* si controlla due volte al secondo, anche mentre sei nelle caverne; quelle già a posto passano da sole */
function stepMissioni(dt) {
  if (!terraMia() || passo < PASSI.length || OB.zitto > 0 || (MI.t -= dt) > 0) return; MI.t = .5; const m = missione(); if (!m || !m.fatto()) return;
  MI.fatte.add(m.id); C.ore += m.ore || 0; if (m.punti) premia(m.punti); if (view != 'colony') return; say(`Missione compiuta: ${premioDi(m)}.${MI.fatte.size == MISSIONI.length ? ' Le hai finite tutte.' : ''}`, 5); [523, 659, 880].forEach((f, k) => setTimeout(() => tone(.35, .1, f, f, 'triangle'), k * 110));
}
/* la 0.15 salvava solo quante ne erano state fatte, in quest'ordine */
const PRIMA = ['torretta', 'infermeria', 'segnale', 'radar', 'nucleo2', 'raggio', 'medico', 'mortaio', 'rendita', 'camminatori', 'segnali', 'nucleo3'];
function resetMissioni(s) {
  MI.t = 1; MI.fatte.clear(); usati.clear(); for (const k of Array.isArray(s?.fatte) ? s.fatte : PRIMA.slice(0, Math.max(0, Math.floor(s?.n) || 0))) if (MISSIONI.some(m => m.id == k)) MI.fatte.add(k);
  if (Array.isArray(s?.usati)) for (const k of s.usati) usati.add(k);
}
