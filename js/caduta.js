// Se la colonia cade: il ricordo dell'ultima ondata, il consiglio, la ripartenza. Qui si cambiano i numeri dell'aiuto

/* pausa: secondi per prepararsi   base, ondata: cristalli garantiti, una parte fissa e una per ogni ondata   ancora: in più a ogni caduta di fila   truppe: il minimo con cui si riparte */
const SOCCORSO = { pausa: 45, base: 120, ondata: 20, ancora: 150, truppe: 6 };
/* da quali momenti vale la pena ripartire: colonia con almeno questa vita e questa parte delle truppe del ricordo precedente. Dopo tante ondate il ricordo si rinnova comunque */
const BUONO = { vita: 60, truppe: .6, ondate: 3 }, ONDATA = 'xenogenesi-ondata';
/* foto: la partita un attimo prima che uscisse lo sciame   volte: cadute di fila   caduta: l'ondata dell'ultima   poi: la partita pronta da cui ripartire */
const RI = { foto: null, volte: 0, caduta: 0 }; let poi = null;
const dimentica = () => Object.assign(RI, { foto: null, volte: 0, caduta: 0 }), copia = s => JSON.parse(JSON.stringify(s)), squadra = f => f.spedizioni.via.reduce((n, v) => n + v.truppe.length, f.crew.length);   // squadra: anche chi era in viaggio

/* a ogni ondata, prima che esca, e al primo istante di una partita */
function ricorda() {
  if (!terraMia()) return;
  const f = RI.foto; if (C.n > RI.caduta) RI.volte = 0; if (f && C.n - f.C.n < BUONO.ondate && (C.hp < BUONO.vita || tutti() < squadra(f) * BUONO.truppe)) return;
  RI.foto = copia(fotografa()); conserva(ONDATA, RI);
}
/* alla riapertura del gioco: vale solo se è intero e di questa partita */
function ritrova(s) {
  try { const { foto: f, volte, caduta } = JSON.parse(localStorage.getItem(ONDATA)); if (integra(f) && squadra(f) >= 0 && Number.isInteger(volte) && Number.isInteger(caduta) && f.C.n <= s.C.n) Object.assign(RI, { foto: f, volte, caduta }); } catch { }
}

/* la superficie torna a quel momento, riparata, con il campo libero, la squadra in salute e un aiuto. Quello che si è trovato esplorando, i punti e la mappa restano di adesso */
function soccorsa() {
  const f = RI.foto, { sites: edifici, livelli, strade, poteri, missioni, spedizioni, frammenti, covi, luoghi } = f, adesso = fotografa(), pochi = Math.max(0, SOCCORSO.truppe - f.crew.length);
  const ore = Math.round(Math.max(f.C.ore, SOCCORSO.base + SOCCORSO.ondata * (f.C.n + 1)) + SOCCORSO.ancora * (RI.volte - 1));
  return copia({
    ...adesso, sites: edifici, livelli, strade, poteri, missioni, spedizioni, frammenti, covi, luoghi, foes: [], view: 'colony', caduta: true, aiuto: Math.round(ore - f.C.ore), stats: { ...adesso.stats, waves: f.stats.waves },
    C: { ...f.C, hp: 100, ore, wave: SOCCORSO.pausa * liv().attesa, ...vistaBase() },
    crew: [...f.crew.map(([x, z, , ...u]) => [x, z, 999, ...u]), ...Array(pochi).fill([99, 99, 999, false, AR.dota, 'fante'])],
  });
}
/* chi era lontano e chi arriva adesso prende posto davanti al Nucleo, dove non c'è già qualcosa. Gli altri restano dove erano */
function schiera() {
  let i = 0; for (const u of crew) if (Math.hypot(u.x, u.z) > GUARDIA.posto) for (; i < 200; i++) {
    const a = i * 2.4, d = Math.sqrt(i) * 1.3, x = 8 + Math.cos(a) * d, z = -9.5 + Math.sin(a) * d; if ([...sites, ...ROCCE].some(s => Math.hypot(s.x - x, s.z - z) < s.r + 1.4) || crew.some(o => o != u && Math.hypot(o.x - x, o.z - z) < 1.6)) continue;
    u.x = u.tx = x; u.z = u.tz = z; break;
  }
}

/* ---------- che cosa è mancato: le righe vere, dalla più importante; a ogni caduta di fila si passa alla seguente. Foto, titolo, spiegazione ---------- */
function consiglio() {
  const n = C.n, ore = Math.floor(C.ore), torri = sites.filter(s => s.kind == 'turret'), lontane = crew.filter(u => Math.hypot(u.x, u.z) > GUARDIA.posto + GUARDIA.raggio).length, vivi = COVI.filter(c => c.vivo).length, potere = ['orbita', 'scudo', 'rinforzi'].find(pronto), costa = (k, l = 1) => `Costa ${EDIFICI[k].costo[l - 1]} cristalli.`;
  const su = livNucleo() + 1, serve = materiale('hub', su)?.[1];   // il materiale che manca per far crescere il Nucleo
  const spesa = !bloccato('mortaio') && !sites.some(s => s.kind == 'mortaio') ? ['mortaio1', `Un mortaio ne costa ${prezzo('mortaio')} e colpisce da lontano gruppi interi.`] : !bloccato('turret') ? ['turret1', `Una torretta ne costa ${prezzo('turret')}, un soldato ${prezzo('fante')}.`]
    : su <= MASSIMO ? [`hub${su}`, serve || `Con il Nucleo al livello ${su} puoi avere più difese.`] : ['turret3', 'Porta al massimo le difese che hai: tocca un edificio per migliorarlo.'];
  if (RI.volte % 3 == 0 && RI.volte && imp.livello != 'facile') return ['scudo', 'Questa ondata è troppo dura?', 'In Pausa puoi scegliere la difficoltà facile: ragni più deboli, in numero minore e più distanti.'];
  const righe = [
    [difese() < 2 && ore < 300, 'turret1', 'Servono più torrette', 'Sparano da sole. Premi Torretta e poi «punto consigliato»: finiscono fra la base e il nido.'],
    [potere, potere, { orbita: 'Il raggio orbitale era pronto', scudo: 'Lo scudo era pronto', rinforzi: 'I rinforzi erano pronti' }[potere], `${POTERI[potere]?.dice} Usali appena serve: i poteri si ricaricano da soli.`],
    [ore >= 300, spesa[0], `Avevi ${ore} cristalli da spendere`, spesa[1]],
    [lontane > 2, 'squadra', `${lontane} truppe erano lontane dalla base`, 'Quando sta per uscire un’ondata tocca Richiama: tornano a difenderla.'],
    [fuori() > 2, 'bussola', `${fuori()} soldati erano in spedizione`, 'Falli partire quando la base può reggere anche senza di loro.'],
    [livNucleo() < 2 && n > 3, 'hub2', 'Porta il Nucleo al livello 2', serve || `Subisce il ${EDIFICI.hub.danni[1]}% dei danni in meno e sblocca ${EDIFICI.hub.sblocca[1]}. ${costa('hub', 2)}`],
    [foes.some(f => f.kind == 'titano'), 'titano', 'Un Titano non si ferma con poco', 'Servono raggio orbitale, mortai e tutta la squadra insieme.'],
    [torri.every(s => s.liv < 2), 'turret2', 'Migliora le torrette', `Al livello 2 il danno passa da ${virgola(EDIFICI.turret.danno[0])} a ${virgola(EDIFICI.turret.danno[1])} e tirano più lontano. ${costa('turret', 2)}`],
    [!sites.some(s => s.kind == 'infermeria'), 'infermeria1', 'Costruisci un’infermeria', `Cura le truppe vicine e ripara la colonia da sola. ${costa('infermeria')}`],
    [vivi && n >= COVO.da, 'squadra', vivi > 1 ? `${vivi} covi mandano ragni da altre direzioni` : 'Un covo manda ragni da un’altra direzione', `Distruggili e le ondate si rimpiccioliscono. Porta almeno ${COVO.pochi} soldati.`],
    [true, 'camminatore', 'Allarga la squadra', 'I camminatori sparano lontano e reggono molti colpi. I medici tengono in piedi tutti.'],
  ].filter(r => r[0]); return righe[Math.max(0, RI.volte - 1) % righe.length].slice(1);
}

/* ---------- la schermata ---------- */
let sveglia = 0;
function fall() {
  if (C.over) return; grida({ e: 'caduta' }); C.hp = 0; registra(); if (!RI.foto) ricorda(); RI.volte++; RI.caduta = C.n; const [k, titolo, testo] = consiglio(), n = RI.foto.C.n + 1; poi = soccorsa(); C.over = true; conserva(CHIAVE, poi); conserva(ONDATA, RI);   // anche chiudendo il gioco adesso si riparte da lì
  for (const t in keys) keys[t] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock();
  $('comeFu').textContent = `Lo sciame ha sfondato il Nucleo${C.n ? ` all’ondata ${C.n}` : ''}${view == 'cave' ? ' mentre eri sotto terra. Quello che hai trovato resta tuo' : ''}.`; $('consiglio').innerHTML = `${foto(k)}<span><b>${titolo}</b>${testo}</span>`;
  $('again').firstChild.textContent = `Riparti dall’ondata ${n}`; $('again').lastElementChild.textContent = `La base torna com’era: ${poi.crew.length} truppe, ${poi.C.ore} cristalli e ${Math.round(poi.C.wave)} secondi per prepararti`; $('dallaprima').hidden = n < 2;
  /* chi stava toccando lo schermo per combattere non deve scegliere per sbaglio */
  const dorme = si => { $('again').disabled = $('dallaprima').disabled = si; }; dorme(true); clearTimeout(sveglia); sveglia = setTimeout(dorme, 700, false);
  if (view == 'colony') { C.tx = 3; C.tz = C.d * .26; cam.position.set(C.tx, C.d * .74, C.tz + C.d * .7); cam.lookAt(C.tx, 0, C.tz); }   // il Nucleo sopra le scritte
  document.body.classList.add('racconto'); $('over').hidden = false; $('over').scrollTop = 0; document.activeElement?.blur(); shriek(1, .4);
}
/* il sipario si apre sulla colonia, qualunque cosa si stesse facendo */
function rialza(testo) { $('over').hidden = true; document.body.classList.remove('racconto'); document.activeElement?.blur(); trans = .5; swapped = true; salva(); say(testo, 8); hud(); [330, 440, 660].forEach((f, i) => setTimeout(() => tone(.4, .1, f, f, 'triangle'), i * 120)); }
function riparti() {
  const r = { ...RI }, s = poi; parti(); ripristina(s); Object.assign(RI, r); rialza(`Ondata ${C.n + 1} fra ${Math.round(C.wave)} secondi: rinforza la base.${s.aiuto > 0 ? ` Dall’orbita ${s.aiuto == 1 ? 'arriva un cristallo' : `arrivano ${s.aiuto} cristalli`}.` : ''}`);
}
/* l'altra scelta: la base resta com'è adesso e lo sciame torna piccolo */
function dallaPrima() {
  foes.forEach(releaseSpider); foes.length = 0; land.pools.forEach(q => q.t = q.life); Object.assign(C, { hp: 100, over: false, wave: SOCCORSO.pausa * liv().attesa, n: 0, v: 0, alarm: 0, ore: Math.max(C.ore, 200) }, vistaBase()); while (crew.length < SOCCORSO.truppe) recruit(99, 99); schiera();
  dimentica(); parti(); setView('colony'); rialza('Le ondate ripartono dalla prima. La base è ancora tua: usa il tempo per rinforzarla.');
}
$('again').onclick = riparti; $('dallaprima').onclick = dallaPrima;
/* qui la tastiera serve solo a scegliere */
addEventListener('keydown', e => { if (!C.over || $('over').hidden || e.ctrlKey || e.metaKey || e.code == 'Tab') return; e.stopImmediatePropagation(); if (e.code == 'Enter' && !e.repeat && document.activeElement?.tagName != 'BUTTON') { e.preventDefault(); $('again').click(); } }, true);
