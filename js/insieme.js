// La colonia in due: la fa andare avanti chi ha aperto la stanza. L'altro telefono la copia, e quello che vi si ordina parte come messaggio

const ENERGIA = { costo: 40, attesa: 30 };                                      // il pulsante che manda energia a chi è nelle caverne: cristalli, secondi
const chiS = s => { const i = sites.indexOf(s); return i < 4 ? -1 - i : s.id; }, sitoDi = n => n < 0 ? sites[-1 - n] : sites.find(s => s.id && s.id == n), truppe = l => Array.isArray(l) ? crew.filter(u => u.id && l.includes(u.id)) : [];
const comanda = (k, ...a) => { if (!AL.qui) return say(`${nomeA()} non è in linea: la colonia aspetta.`, 4); grida({ e: 'ordine', k, a }); };

/* gli ordini che l'ospite può dare: chi ha la colonia li controlla di nuovo, perché intanto può essere cambiato qualcosa */
const ORDINI = {
  puoStrada: (s, v) => s.liv == MASSIMO && !!STRADE[s.kind] && Object.hasOwn(STRADE[s.kind], v) && (!!s.via || ambra() > 0) && C.ore >= PEDAGGIO.ore,
  costruisci(k, x, z) { if (!Object.hasOwn(EDIFICI, k) || !Number.isFinite(x) || !Number.isFinite(z) || bloccato(k) || vieta(k, x, z) || C.ore < prezzo(k)) return; C.ore -= prezzo(k); place(k, x, z); avvisa(`${nomeA()} costruisce: ${EDIFICI[k].nome}.`); },
  addestra(k) { if (!Object.hasOwn(TRUPPE, k) || bloccato(k) || C.ore < TRUPPE[k].costo) return; arruola(k); },
  sali(n) { const s = sitoDi(n); if (s && EDIFICI[s.kind].costo[s.liv] <= C.ore && !materiale(s.kind, s.liv + 1)) sali(s); }, smonta(n) { const s = sitoDi(n); if (s) smonta(s); }, strada(n, v) { const s = sitoDi(n); if (s && ORDINI.puoStrada(s, v)) prendiStrada(s, v); },
  ordine(l, x, z) { if (Number.isFinite(x) && Number.isFinite(z)) order({ x, z }, truppe(l)); }, dota(k, l) { if (!Object.hasOwn(DOTAZIONI, k)) return; if (!AR.loro.includes(k)) AR.loro.push(k); AR.dota = k; for (const u of truppe(l)) if (u.tipo == 'fante') arma(u, k); },
  usa(k, x, z) { if (!Object.hasOwn(POTERI, k) || !pronto(k) || POTERI[k].mira && !(Number.isFinite(x) && Number.isFinite(z))) return; usa(k, { x, z }); }, evolvi(k) { if (C.era < 2 && H.relic && Object.hasOwn(FINALI, k)) evolve(k); },
  parte(k) { if (Object.hasOwn(METE, k)) parte(k); }, ordina(k, si) { const v = SP.via.find(v => v.k == k && v.fase == 'attesa'); if (v) { if (fermo == 'incontro') chiudiIncontro(); ordina(v, !!si); } },
};
const avvisa = s => { if (view == 'colony') say(s, 4); };
Object.assign(FATTI, {
  ordine({ k, a }) { if (terraMia() && k != 'puoStrada' && Object.hasOwn(ORDINI, k) && Array.isArray(a) && !C.over) ORDINI[k](...a); },
  soldato({ i }) { const u = !terraMia() && crew.find(u => u.id == i); if (u) cadeU(u, 1e9); }, nemico({ i }) { const f = !terraMia() && foes.find(f => f.id == i); if (f) cadeF(f); },
  onda({ n }) { if (terraMia()) return; C.n = n; stats.waves++; if (view == 'colony') { say(titani(n) ? 'Un Titano esce dal nido.' : 'Lo sciame esce dal nido.'); shriek(titani(n) ? 1 : .7, titani(n) ? .3 : 1); } },
  raggio({ x, z }) { if (!terraMia()) colpisci(x, z); }, capsula({ x, z }) { if (!terraMia()) manda({ x, z }); }, bava({ i, x, z }) { const c = COVI[i]; if (c && !terraMia()) { c.bx = x; c.bz = z; lanciaSputo(c); } },
  caduta() { if (!terraMia()) { C.hp = 0; say(`La colonia è caduta. ${nomeA()} sceglie da dove ripartire.`, 30); shriek(1, .4); } },
});

/* ---------- la fotografia della colonia ---------- */
let lentaPrima = '';
/* tutto: anche quello che cambia di rado */
function fotoTerra(tutto) {
  for (const l of [crew, foes, sites]) for (const o of l) o.id ??= nuovoId(); const g = { o: tondo(C.ore), p: tondo(DU.preso), h: tondo(C.hp), w: Number.isFinite(C.wave) ? tondo(C.wave) : -1, n: C.n, v: C.v, a: tondo(C.alarm), po: Object.values(PO).map(tondo), c: crew.map(u => [u.id, u.tipo, tondo(u.x), tondo(u.z), tondo(u.tx), tondo(u.tz), tondo(u.hp), u.arma]), f: foes.map(f => [f.id, f.kind, tondo(f.x), tondo(f.z), tondo(f.yaw), tondo(f.hp)]) };
  const l = { s: sites.map(s => [s.id, s.kind, s.x, s.z, s.liv, s.via]), m: [...MI.fatte], u: [...usati], sp: fotoSpedizioni(), fr: FRAMMENTI.flatMap((f, i) => f.preso ? [i] : []), cv: COVI.map(c => +c.vivo), lu: [...PA.luoghi], pa: passo, ti: AR.titani }, segno = JSON.stringify({ ...l, sp: l.sp.via.map(v => [v.k, v.fase, v.truppe.length, v.esito]).concat(l.sp.reperti) }); if (tutto || segno != lentaPrima) { lentaPrima = segno; g.l = l; } return g;
}
/* mette in pari un elenco: chi c'è già si aggiorna, chi manca nasce, chi non è più nell'elenco se ne va */
function allinea(lista, righe, uguale, nuovo, cambia, via) {
  const vivi = new Set(); for (const r of righe) { if (!Array.isArray(r) || !(r[0] > 0)) continue; let o = lista.find(o => o.id == r[0]) || lista.find(o => !o.id && uguale(o, r)); if (!o && !(o = nuovo(r))) continue; o.id = r[0]; vivi.add(o); cambia(o, r); }
  for (let i = lista.length; i--;) if (!vivi.has(lista[i])) via(lista[i], i);
}
const licenzia = u => { land.remove(u.g); u.g.skeleton.dispose(); u.g.material.dispose(); };
function leggiTerra(g) {
  if (!g || !Array.isArray(g.c) || !Array.isArray(g.f) || ![g.o, g.p, g.h, g.w, g.n, g.v, g.a].every(Number.isFinite)) return; C.ore = g.o + DU.dato - g.p; C.hp = g.h; C.wave = g.w < 0 ? Infinity : g.w; C.n = g.n; C.v = g.v; C.alarm = g.a; if (Array.isArray(g.po)) Object.keys(PO).forEach((k, i) => { if (Number.isFinite(g.po[i])) PO[k] = g.po[i]; });
  allinea(crew, g.c.filter(r => Object.hasOwn(TRUPPE, r[1]) && r.slice(2, 7).every(Number.isFinite)), (u, r) => u.tipo == r[1], r => { const u = recruit(r[2], r[3], r[1]); u.sel = true; return u; }, (u, r) => {
    u.r = [r[2], r[3]]; if (!(u.mio > time)) { u.tx = r[4]; u.tz = r[5]; } u.hp = r[6]; if (u.arma != r[7] && u.tipo == 'fante' && Object.hasOwn(DOTAZIONI, r[7]) && !(u.mio > time)) arma(u, r[7]); }, (u, i) => { crew.splice(i, 1); licenzia(u); });
  allinea(foes, g.f.filter(r => Object.hasOwn(SPECIE, r[1]) && r.slice(2, 6).every(Number.isFinite)), (f, r) => f.kind == r[1], r => foes.length < 70 ? rise(r[1], r[2], r[3], undefined, r[4]) : null, (f, r) => { f.r = [r[2], r[3]]; f.hp = r[5]; f.vita = Math.max(f.vita || 0, f.hp); }, (f, i) => { foes.splice(i, 1); releaseSpider(f); });
  const l = g.l; if (!l || !Array.isArray(l.s)) return;
  const quali = new Set(l.s.map(r => r[0])); l.s.forEach(([id, kind, x, z, liv, v], i) => {
    if (!Object.hasOwn(EDIFICI, kind) || ![x, z, liv].every(Number.isFinite)) return; liv = clamp(Math.floor(liv), 1, MASSIMO); let s = i < 4 ? sites[i] : sites.find((s, j) => j > 3 && (s.id == id || !s.id && s.kind == kind && Math.hypot(s.x - x, s.z - z) < .5)) || place(kind, x, z, true, liv); s.id = id; if (s.liv != liv) livella(s, liv, true); if (s.via != v && (!v || Object.hasOwn(STRADE[kind] || {}, v))) { s.via = v || ''; livella(s, liv, true); if (v) { s.via = v; } }
  });
  for (let i = sites.length; i-- > 4;) { const s = sites[i]; if (quali.has(s.id)) continue; land.remove(s.g); sites.splice(i, 1); if (scelto == s) scegli(null); }
  const elenco = (l, si) => (Array.isArray(l) ? l : []).filter(si); MI.fatte.clear(); for (const k of elenco(l.m, k => MISSIONI.some(m => m.id == k))) MI.fatte.add(k); for (const k of elenco(l.u, k => Object.hasOwn(POTERI, k))) usati.add(k); if (fermo != 'incontro') resetSpedizioni(l.sp); FRAMMENTI.forEach((f, i) => f.preso = elenco(l.fr, () => true).includes(i));
  COVI.forEach((c, i) => { if (c.vivo && l.cv?.[i] === 0) { c.vivo = false; c.hp = 0; } }); PA.luoghi.clear(); for (const i of elenco(l.lu, i => LUOGHI[i])) { PA.luoghi.add(i); PA.svegli.add(i); } if (l.pa >= 0) passo = Math.max(passo, l.pa); if (l.ti >= 0) AR.titani = l.ti; scheda(); hud();
}
/* fra una fotografia e l'altra ognuno cammina da solo; qui si riavvicina a dove dovrebbe essere */
function correggi(dt) {
  const k = damp(3, dt); for (const l of [crew, foes]) for (const u of l) { if (!u.r) continue; const dx = u.r[0] - u.x, dz = u.r[1] - u.z, d = Math.hypot(dx, dz); if (d > 7) { u.x += dx; u.z += dz; if (u.legs) replant(u); } else if (d > .7) { u.x += dx * k; u.z += dz * k; u.r[0] += u.vx * dt; u.r[1] += u.vz * dt; } }
}

/* ---------- energia per chi esplora ---------- */
let energiaT = 0;
function mostraAiuto(via) { const b = $('pAi'); b.hidden = via || !(DU.on && AL.qui && AL.sotto); if (b.hidden) return; const t = Math.ceil(energiaT - time); b.classList.toggle('manca', t > 0 || C.ore < ENERGIA.costo); b.style.setProperty('--q', Math.max(0, t) / ENERGIA.attesa); sottoscritta(b, t > 0 ? minuti(t) : C.ore < ENERGIA.costo ? `mancano ${manca(ENERGIA.costo)}` : `${ENERGIA.costo} cristalli`); }
$('pAi').onclick = () => { if (time < energiaT || !DU.on || !AL.sotto) return; if (C.ore < ENERGIA.costo) return poveri(ENERGIA.costo); incassa(-ENERGIA.costo); energiaT = time + ENERGIA.attesa; grida({ e: 'energia' }); say(`Energia mandata a ${nomeA()}.`, 3); tone(.4, .12, 520, 1040, 'sine'); hud(); };
