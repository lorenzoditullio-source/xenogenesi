// Salvataggio nel browser: la partita si salva da sola e alla riapertura si riprende da lì

const CHIAVE = 'xenogenesi-partita', FORMATO = 1, OGNI = 5;   // secondi fra un salvataggio e l'altro
let daLeggere = false;                                       // il salvataggio è di prima che la storia parlasse di Varga: si racconta una volta
let salvaT = OGNI, fermo = '';                               // fermo: il mondo è in attesa e questa è la schermata aperta

/* dove si riparte: mai sul lago di acido né in mezzo allo scontro */
function riparo() {
  if (mondo > 1) return NIV.riparo();
  const { x, z } = H.p; if (H.q && !(H.down > 0)) return [x, z]; if (H.down > 0) return [0, H.open >= 1 && z < -36 ? DOOR + 5.5 : 0];
  if (!Q.won && z < DOOR + 3) return [0, DOOR + 5.5]; if (Math.abs(z - DOOR) < 3) return [0, DOOR + 5.5];
  return pool(z) > 0 ? [0, z < -28 ? -37 : -18.5] : [x, z];
}
function fotografa() {
  const { ore, hp, era, way, wave, n, v, tx, tz, d } = C, [x, z] = riparo();
  return {
    v: FORMATO, view, passo, C: { ore, hp, era, way, wave: Number.isFinite(wave) ? wave : 0, n, v, tx, tz, d }, H: { x, z, yaw: H.yaw, hp: H.hp || massimo(), rampino: H.rampino, tuta: H.tuta, caldo: H.caldo, corrente: H.corrente, strappata: H.strappata, celle: H.celle, stivali: H.stivali, spore: H.spore, stanze: STANZE.map(q => [q.aperta, q.piena]), relic: H.relic, open: H.open > 0, seen: [...H.seen] }, Q: { won: Q.won, fine: Q.end > 0, fase: queen?.phase || 1 }, stats: { ...stats }, met: [...met], arsenale: { ...AR }, note: [...AV.note], letta: true, guida: GU.passo, casse: [...PA.casse], gara: { ...GARA }, luoghi: [...PA.luoghi], mondo, nivalis: fotoNivalis(),
    sites: sites.slice(4).map(s => [s.kind, s.x, s.z, s.liv, s.via]), livelli: sites.slice(0, 4).map(s => s.liv), strade: sites.slice(0, 4).map(s => s.via), poteri: { ...PO }, missioni: { fatte: [...MI.fatte], usati: [...usati] }, spedizioni: fotoSpedizioni(), tempesta: fotoTempesta(), frammenti: FRAMMENTI.flatMap((f, i) => f.preso ? [i] : []), covi: fotoCovi(), crew: crew.map(u => [u.x, u.z, u.hp, u.big, u.arma, u.tipo]), foes: foes.filter(f => !f.mother).map(f => [f.kind, f.x, f.z, f.hp]), bugs: bugs.filter(b => !b.mother && !b.s.corazza).map(b => [b.kind, b.hx, b.hz, b.hp, b.st == 'agguato' || b.st == 'soffitto' ? b.st : 'terra'])
  };
}
/* tace se la memoria è piena o vietata: si gioca lo stesso */
const conserva = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch { } };
function salva() { salvaT = OGNI; if (pagina >= 0 || fermo == 'ripresa' || fermo == 'titoli' || C.over || SF.on) return; contaGiorno(); if (!terraMia()) return;   /* chi è ospite non salva: la partita è di chi ha aperto la stanza */ registra(); conserva(CHIAVE, fotografa()); }
function cancella() { try { localStorage.removeItem(CHIAVE); localStorage.removeItem(ONDATA); } catch { } }
/* una partita con tutti i pezzi al loro posto, altrimenti niente */
function integra(s) {
  try {
    const num = (...l) => l.every(Number.isFinite), { C: c, H: h, Q: q } = s;
    return s.v == FORMATO && num(c.ore, c.hp, c.wave, c.n, c.tx, c.tz, c.d, h.x, h.z, h.yaw, h.hp, q.fase, s.passo, ...Object.keys(stats).map(k => s.stats[k]))
      && s.crew.every(u => num(u[0], u[1], u[2])) && s.sites.every(b => build[b[0]] && num(b[1], b[2])) && [...s.foes, ...s.bugs].every(b => SPECIE[b[0]] && num(b[1], b[2], b[3])) && Array.isArray(h.seen) && Array.isArray(s.met) ? s : null;
  } catch { return null; }
}
function leggi() { try { return integra(JSON.parse(localStorage.getItem(CHIAVE))); } catch { return null; } }

/* rimette tutto al suo posto partendo da una partita nuova */
function ripristina(s) {
  newGame(); DU.nuova = 'resta'; const { C: c, H: h, Q: q } = s; resetArsenale(s.arsenale); resetAvventura(s.note);
  Object.assign(C, c, { hp: Math.max(40, c.hp), wave: Math.max(12, c.wave), v: Number.isFinite(c.v) ? c.v : Math.min(c.n, CRESCE.dopo) }); passo = s.passo; Object.assign(stats, s.stats); for (const k of s.met) met.add(k);   // un po' di respiro a chi torna
  const grado = l => clamp(Math.floor(l) || 1, 1, MASSIMO); const riprende = (b, v) => { if (b.liv == MASSIMO && typeof v == 'string' && Object.hasOwn(STRADE[b.kind] || {}, v)) { b.via = v; addobba(b); } }; for (const [k, x, z, l, v] of s.sites) riprende(place(k, x, z, false, grado(l)), v); sites.slice(0, 4).forEach((b, i) => { if (grado(s.livelli?.[i]) > 1) livella(b, grado(s.livelli[i])); riprende(b, s.strade?.[i]); }); resetPoteri(s.poteri); resetMissioni(s.missioni);   // i salvataggi di prima della 0.15 non hanno livelli, poteri e missioni
  for (const u of crew.splice(0)) { land.remove(u.g); u.g.skeleton.dispose(); u.g.material.dispose(); } for (const [x, z, hp, big, a, tipo] of s.crew) { const u = recruit(x, z, TRUPPE[tipo] ? tipo : big); if (u.tipo == 'fante') arma(u, AR.loro.includes(a) ? a : 'fucile'); u.hp = Math.min(hp, vitaMax(u)); u.sel = true; }
  foes.forEach(releaseSpider); foes.length = 0; for (const [k, x, z, hp] of s.foes) rise(k, x, z).hp = hp;
  resetNivalis(s.nivalis); if (s.mondo == 2 && q.won) cambiaMondo(2);
  bugs.forEach(releaseSpider); bugs.length = 0; for (const [k, x, z, hp, st] of s.bugs) { const b = hatch(k, x, 0, z, z * 1.7, st); b.hp = hp; if (st == 'soffitto') hang(b); else b.y = floorH(x, z); if (st == 'agguato') b.m.visible = false; }
  H.rampino = !!h.rampino; H.tuta = !!h.tuta; H.caldo = !!(h.caldo ?? h.relic); H.corrente = !!(h.corrente ?? h.rampino); H.strappata = !!h.strappata && !h.tuta; H.celle = h.celle > 0 ? 3 : 0; H.stivali = !!h.stivali; H.spore = !!h.spore; resetCasse(s.casse); resetLuoghi(s.luoghi); resetTempesta(s.tempesta, s.frammenti); resetCovi(s.covi); resetSpedizioni(s.spedizioni); STANZE.forEach((q, i) => { const [a, b] = h.stanze?.[i] || []; q.aperta = q.porta = !q.membrana || a ? 1 : 0; q.piena = !!b; }); veste(); mostraStanze();   // i salvataggi vecchi non le hanno
  H.hp = h.hp; H.yaw = h.yaw; H.relic = !!h.relic; relic.visible = !h.relic; for (const i of h.seen) H.seen.add(i);
  if (h.open) { H.open = gate = 1; membrane.visible = false; } Q.won = !!q.won; if (q.fine) Q.end = .5;
  if (h.open && !q.won) { summon(); if (q.fase > 1) { queen.phase = Math.min(3, q.fase); Q.on = true; restQueen(); cracks(); } }
  H.p.set(h.x, standH(h.x, h.z, 9), h.z); H.q = stanza(h.x, h.z); tanks(); evo(); if (s.caduta) schiera(); resetGuida(s.guida ?? LEZIONI.length); resetGara(s.gara); setView(s.view == 'colony' ? 'colony' : 'cave'); hud();
}

/* ---------- alla riapertura ---------- */
function proponi(s) {
  ripristina(s); ritrova(s); fermo = 'ripresa'; daLeggere = !s.letta; view == 'cave' ? stepCave(0, time) : stepLand(0, time); document.body.classList.add('racconto'); const m = Math.max(1, Math.round(s.stats.t / 60));
  $('dove').textContent = s.caduta ? `La colonia era caduta. Riparti dall’ondata ${C.n + 1}, con la base riparata e ${Math.round(C.wave)} secondi per prepararti.` : mondo > 1 ? `Sei su Nivalis, il mondo dei Primi. ${tappa() ? `Obiettivo: ${minuscola(oppure(tappa().testo))}.` : 'La storia è conclusa.'}` : s.Q.won ? `Hai già battuto la Matriarca. La colonia è nella ${C.era > 1 ? 'seconda' : 'prima'} epoca.` : `${C.era > 1 ? 'Seconda' : 'Prima'} epoca, ${C.n ? `ondata ${C.n}` : 'prima ondata in arrivo'}, colonia al ${Math.round(C.hp)}%. Hai giocato ${m == 1 ? 'un minuto' : m + ' minuti'}.`;
  chiedi(false); $('ripresa').hidden = false;
}
function chiedi(si) { $('scelta').hidden = si; $('conferma').hidden = !si; }
function chiudiRipresa() { fermo = ''; $('ripresa').hidden = true; document.body.classList.remove('racconto'); document.activeElement?.blur(); }
$('riprendi').onclick = () => { chiudiRipresa(); veil = 1; if (daLeggere) { daLeggere = false; rileggi(salva); } else salva(); };
$('dacapo').onclick = () => chiedi(true); $('ripensaci').onclick = () => chiedi(false);
$('sicuro').onclick = () => { cancella(); chiudiRipresa(); newGame(); apriStoria(); };
/* finché è aperta, la tastiera serve solo ai suoi pulsanti */
addEventListener('keydown', e => { if (fermo != 'ripresa' || e.ctrlKey || e.metaKey || e.code == 'Tab') return; e.stopImmediatePropagation(); audio(); if (['Enter', 'Space'].includes(e.code) && document.activeElement?.tagName != 'BUTTON') { e.preventDefault(); if (!e.repeat && !$('scelta').hidden) $('riprendi').click(); } }, true);

/* si salva anche quando il gioco passa in secondo piano o si chiude: sul telefono può essere l'ultimo momento utile */
addEventListener('pagehide', salva); addEventListener('visibilitychange', () => { if (document.hidden) salva(); });
