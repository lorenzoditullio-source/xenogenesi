// Le strade: per ogni arma dell'esploratrice, e per tre difese al livello 3, due modi diversi di combattere fra cui scegliere. Qui si cambiano i numeri

/* una strada nuova costa un'ambra dei Primi e poi punti (per un'arma) o cristalli (per una difesa). Tornare a una strada già aperta di un'arma non costa nulla; cambiare strada a una difesa costa solo i cristalli */
const PEDAGGIO = { punti: 40, ore: 120 };
/* cambia: i valori che sostituiscono quelli di ARMI o, al livello 3, quelli di EDIFICI
   salta: ragni su cui rimbalza   carica: il colpo speciale, uno ogni quanti spari   spinge: metri al secondo   scossa: vicini colpiti, metri, parte del danno   inchioda: secondi
   brace: raggio, secondi, danno al secondo   brina: secondi, velocità che resta   ogni, colpi: per una difesa, secondi e bersagli */
const STRADE = {
  raggio: {
    rimbalzo: { nome: 'Rimbalzo', dice: 'Ogni colpo salta su un secondo ragno vicino.', cambia: { salta: 1 } },
    sovraccarico: { nome: 'Sovraccarico', dice: 'Un colpo su cinque è carico: colpisce forte e scoppia.', cambia: { carica: { quanti: 5, danno: 3, scoppio: 2.2, vel: 34 } } },
  },
  ventaglio: {
    spinta: { nome: 'Spinta', dice: 'Scaglia via i ragni che ti saltano addosso.', cambia: { spinge: 8 } },
    canna: { nome: 'Canna lunga', dice: 'Colpi più stretti, che arrivano tre volte più lontano.', cambia: { largo: .055, vita: .75 } },
  },
  lancia: {
    catena: { nome: 'Catena', dice: 'La scossa passa dal primo ragno a due vicini.', cambia: { scossa: [2, 7, .4] } },
    arpione: { nome: 'Arpione', dice: 'Inchioda a terra chi colpisce per due secondi e mezzo.', cambia: { inchioda: 2.5 } },
  },
  granate: {
    fuoco: { nome: 'Incendiarie', dice: 'Dove scoppiano resta un fuoco: brucia i ragni, non te.', cambia: { brace: [2.8, 4.5, 2] } },
    gelata: { nome: 'Gelate', dice: 'Lo scoppio rallenta tutto il gruppo per quattro secondi.', cambia: { brina: [4, .3] } },
  },
  turret: {
    raffica: { nome: 'Raffica', dice: 'Spara il doppio più in fretta, ma più da vicino.', cambia: { danno: 5, portata: 13, ogni: .28 } },
    cecchino: { nome: 'Cecchino', dice: 'Colpi pesanti da molto lontano, sul ragno più forte.', cambia: { danno: 26, portata: 27, ogni: 1.6 } },
  },
  mortaio: {
    incendiario: { nome: 'Incendiario', dice: 'Dove cade il colpo resta un fuoco che brucia i ragni.', cambia: { danno: 8, brace: [3.6, 6, 3] } },
    grappolo: { nome: 'Grappolo', dice: 'Il colpo si apre in altri quattro, tutto intorno.', cambia: { danno: 8, schegge: 4 } },
  },
  gelo: {
    profondo: { nome: 'Gelo profondo', dice: 'I ragni vicini quasi si fermano.', cambia: { lento: 80 } },
    scariche: { nome: 'Scariche', dice: 'Oltre a rallentare, colpisce tre ragni alla volta.', cambia: { colpi: 3, ogni: 1.4, scarica: 6 } },
  },
};
const viaDi = s => s.via && STRADE[s.kind]?.[s.via]?.cambia;
/* l'arma in mano, con la sua strada */
const VARIANTI = {}; for (const k in ARMI) for (const v in STRADE[k]) { const a = VARIANTI[v] = { ...ARMI[k], ...STRADE[k][v].cambia }; if (a.carica) a.carica = { ...a, ...a.carica, carica: null, piena: true }; }
const armaOra = () => VARIANTI[AR.strade[AR.arma]] || ARMI[AR.arma];

/* ---------- l'ambra ----------
   non si conta a parte: è quella trovata meno quella usata. Così vale anche per le partite cominciate prima, e una difesa smontata la restituisce */
const PRIMI = ['nella cripta, dietro la membrana a sinistra della reliquia', 'nella galleria in alto a destra, oltre il lago', 'in fondo alla caverna del lago acido', 'in fondo alla foresta di funghi, la prima apertura a destra', 'in fondo alla necropoli, dietro la prima membrana a sinistra'];
const ambraTrovata = () => { let n = PA.casse.size + AR.titani; for (let i = 0; i < PRIMI.length; i++) if (preso(i)) n++; return n; }, ambraUsata = () => { let n = AR.aperte.length; for (const s of sites) if (s.via) n++; return n; };
const ambra = () => Math.max(0, ambraTrovata() - ambraUsata()), ambre = n => n == 1 ? '1 ambra' : `${n} ambre`;
const doveAmbra = () => { const i = PRIMI.findIndex((_, i) => !preso(i)); return `Serve un’ambra dei Primi: ${i >= 0 ? `la prossima è ${PRIMI[i]}` : PA.casse.size < CASSE.length ? 'ce n’è una in ogni cassa della squadra di Varga' : 'i Titani ne portano una addosso'}.`; };

/* per un'arma: la apre o ci torna. Vero se è cambiato qualcosa */
function prendiVia(k, v) {
  if (!AR.mie.includes(k) || !STRADE[k] || !Object.hasOwn(STRADE[k], v) || AR.strade[k] == v) return false;
  if (!AR.aperte.includes(v)) { if (AR.punti < PEDAGGIO.punti || !ambra()) return false; AR.punti -= PEDAGGIO.punti; AR.aperte.push(v); suonaAcquisto(); }
  AR.strade[k] = v; H.serie = 0; return true;
}
/* per una difesa al livello 3 */
function prendiStrada(s, v) {
  if (s.via != v && !terraMia() && ORDINI.puoStrada(s, v)) { comanda('strada', chiS(s), v); return true; }
  if (s.liv < MASSIMO || !STRADE[s.kind] || !Object.hasOwn(STRADE[s.kind], v) || s.via == v) return false; if (!s.via && !ambra()) { say(doveAmbra(), 8); return false; } if (C.ore < PEDAGGIO.ore) { poveri(PEDAGGIO.ore); return false; }
  C.ore -= PEDAGGIO.ore; s.via = v; livella(s, s.liv, true); if (view == 'colony') { suonaAcquisto(); say(`${EDIFICI[s.kind].nome}, strada scelta: ${STRADE[s.kind][v].nome}.`, 4); } scheda(); hud(); return true;
}
/* le due strade dell'arma in mano, da mettere sotto di lei nell'Arsenale */
function vieArma(k) {
  const n = ambra(); return `<div class="vie"><p>${AR.strade[k] || n ? `Due strade per l’arma in mano: ${ARMI[k].nome}.` : doveAmbra()}</p>` + Object.entries(STRADE[k]).map(([v, a]) => {
    const su = AR.strade[k] == v, mia = AR.aperte.includes(v), no = !mia && (!n ? 'Serve 1 ambra' : AR.punti < PEDAGGIO.punti ? `Mancano ${PEDAGGIO.punti - AR.punti} punti` : ''); return `<button data-via="${v}" aria-pressed="${su}" class="${no ? 'manca' : ''}">${foto(v)}<b>${a.nome}</b><span>${a.dice}</span><em>${su ? 'In uso' : mia ? 'Usa' : no || `1 ambra e ${PEDAGGIO.punti} punti`}</em></button>`;
  }).join('') + '</div>';
}

/* ---------- effetti ---------- */
/* il tempo di un ragno rallenta: k è la parte che ne resta */
function rallenta(b, k, sec) { if (b.s.corazza) return; if (b.sc == cave && !grottaMia()) grida({ e: 'lento', i: b.id, k, s: sec }); b.rk = b.rt > 0 ? Math.min(b.rk, k) : k; b.rt = Math.max(b.rt || 0, sec); }
/* un fuoco per terra: brucia solo i ragni. Usa le stesse chiazze delle pozze acide, di un altro colore */
function brace(sc, x, z, [r, vita, danno], forte = 1) { const q = openPool(sc, x, z, r, vita); q.mio = danno * forte; q.m.material.u.uHit.value = 1; }
/* una scossa fra due punti: tre tratti spezzati, da una riserva per ogni mondo */
const LAMPO = { tratti: 3, n: 24, dura: .16 }, lampoM = { viola: new T.MeshBasicMaterial({ color: new T.Color(4.6, 3, 9) }), gelo: new T.MeshBasicMaterial({ color: new T.Color(3, 6.5, 9) }) }, lampi = new Map(), zA = V(0, 0, 0), zB = V(0, 0, 0);
for (const sc of [cave, land]) lampi.set(sc, Array.from({ length: LAMPO.n }, () => { const o = add(sc, G.box(.07, .07, 1), lampoM.viola); o.castShadow = o.receiveShadow = o.visible = false; return { o, t: 0 }; }));
function lampo(sc, a, b, m) {
  if (sc.hidden) return; zA.copy(a); for (let i = 1; i <= LAMPO.tratti; i++) {
    const q = lampi.get(sc).find(q => !q.o.visible); if (!q) return; zB.lerpVectors(a, b, i / LAMPO.tratti); if (i < LAMPO.tratti) { zB.x += Math.random() - .5; zB.y += Math.random() - .5; zB.z += Math.random() - .5; }
    q.o.material = m; q.o.visible = true; q.t = LAMPO.dura; q.o.position.lerpVectors(zA, zB, .5); q.o.lookAt(zB); q.o.scale.z = zA.distanceTo(zB); zA.copy(zB);
  }
  burst(sc, b, { n: 7, c: m == lampoM.viola ? 0x9a7bff : COL.ice, k: 3, sp: 4, up: 2, size: .05, life: .3 });
}
/* il ragno più vicino a q, nella stessa stanza, che non sia fra i presi */
function altroRagno(q, r, presi) { let m = null; for (const b of bugs) { if (b == q || !b.m.visible || b.st == 'agguato' || b.q != q.q || presi.has(b)) continue; const d = Math.hypot(b.x - q.x, b.z - q.z); if (d < r) { r = d; m = b; } } return m; }
const sQ = V(0, 0, 0), sR = V(0, 0, 0), toccati = new Set();
/* un ragno della grotta appena colpito da un proiettile con una strada. Vero se il proiettile prosegue */
function dopoIlColpo(b, q, n, ux, uz) {
  const w = b.a; if (w.inchioda && !q.dead) { rallenta(q, .04, w.inchioda / Math.max(1, q.S * .6)); burst(cave, mid(q, sQ), { n: 14, c: w.tinta, k: 2.5, sp: 2, up: 1, size: .07, life: .7, g: 2 }); }
  if (w.spinge && !q.dead && !q.air && q.hp > 0) { if (q.S < 1.6) Object.assign(q, { st: 'balzo', act: '', air: true, done: true, vy: 4, vx: ux * w.spinge / q.S, vz: uz * w.spinge / q.S }); else { q.vx += ux * 5; q.vz += uz * 5; } }
  if (w.scossa && b.presi.size == 1) { const [quanti, r, parte] = w.scossa; toccati.clear(); for (const o of b.presi) toccati.add(o); sR.set(q.x, q.y + q.h, q.z); for (let i = 0; i < quanti; i++) { const o = altroRagno(q, r, toccati); if (!o) break; toccati.add(o); lampo(cave, sR, mid(o, sQ), lampoM.viola); strike(o, n * parte, 0, 0); } noise(.16, .3, 6000, 1800, 2); }
  if (!(b.salti > 0)) return false; const o = altroRagno(q, 8, b.presi); if (!o) return false;
  b.salti--; const v = b.v.length(); b.v.subVectors(mid(o, sQ), b.o.position).normalize().multiplyScalar(v); b.t = .5; b.o.lookAt(sQ); return true;
}
/* la difesa con una strada che colpisce da sola: il Pilone con le scariche */
function scarica(s, dt) {
  const w = viaDi(s); if (!w?.scarica || (s.cd -= dt) > 0) return; const r = val(s, 'portata'); let n = 0; toccati.clear(); sR.set(s.x, 4.8, s.z);
  for (; n < w.colpi; n++) { let f = null, d = r; for (const q of foes) { const k = Math.hypot(q.x - s.x, q.z - s.z); if (k < d && !toccati.has(q)) { d = k; f = q; } } if (!f) break; toccati.add(f); lampo(land, sR, sQ.set(f.x, f.y + f.h, f.z), lampoM.gelo); damage(f, w.scarica * (1 + AR.liv.torrette / 3), f.x - s.x, f.z - s.z); }
  s.cd = n ? w.ogni : .2; if (n && !land.hidden) noise(.14, .12, 5200, 1500, 2);
}
/* le schegge del mortaio partono dal punto dello scoppio */
function grappolo(b) { const da = Math.random() * TAU; for (let i = 0; i < b.schegge; i++) { const q = bombe.find(q => !q.o.visible && q != b); if (!q) return; const a = da + i / b.schegge * TAU; q.a.set(b.x, .4, b.z); Object.assign(q, { x: b.x + Math.cos(a) * 4.6, z: b.z + Math.sin(a) * 4.6, t: 0, danno: b.danno * .6, r: 2.8, volo: .5, alto: 2.2, schegge: 0, brace: null }); q.o.visible = true; q.o.position.copy(q.a); } }

let bruciaT = 0, ambraPrima = 0;
function stepStrade(dt) {
  for (const l of lampi.values()) for (const q of l) if (q.o.visible && (q.t -= dt) < 0) q.o.visible = false; for (const s of sites) if (s.via == 'scariche' && s.k >= 1) scarica(s, dt);
  if ((bruciaT -= dt) < 0) {
    bruciaT = .4; for (const q of cave.pools) if (q.m.visible && q.mio) for (let i = bugs.length; i--;) { const b = bugs[i]; if (b?.m.visible && !b.air && b.st != 'soffitto' && b.st != 'agguato' && Math.hypot(b.x - q.x, b.z - q.z) < q.now + b.S * .4) strike(b, q.mio * .4, 0, 0); }
    for (const q of land.pools) if (q.m.visible && q.mio) for (let i = foes.length; i--;) { const f = foes[i]; if (!f.air && Math.hypot(f.x - q.x, f.z - q.z) < q.now + f.S * .4) damage(f, q.mio * .4); }
  }
  /* la prima volta che c'è di che scegliere, una riga lo dice */
  const n = ambra(); if (n && !AR.aperte.length && sayT <= 0 && !impara()) { if (AR.punti >= PEDAGGIO.punti) tell('strade', `Hai ${ambre(n)} dei Primi. Apri l’Arsenale e scegli una strada per la tua arma: cambia il modo in cui combatti.`, 8); else tell('ambra', `Hai ${ambre(n)} dei Primi. Con ${PEDAGGIO.punti} punti, nell’Arsenale, apre una strada nuova per la tua arma.`, 7); }
}

/* ---------- come si riconosce una difesa che ha scelto ---------- */
const FREGI = {
  raffica: s => [s.g.guns, [[-.72, .3], [.72, .3], [0, .42]].flatMap(([x, y]) => [[G.cyl(.09, .11, 2, 10), 0x1b2329, x, y, -1.1, Math.PI / 2], [G.cyl(.15, .15, .3, 12), 'coral', x, y, -2.1, Math.PI / 2]])],
  cecchino: s => [s.g.guns, [[G.cyl(.13, .2, 4.2, 12), 0x1b2329, 0, .5, -2, Math.PI / 2], [G.cyl(.24, .24, .5, 12), 0xe6dcc6, 0, .5, -4.1, Math.PI / 2], [torus(.26, .05, 6, 20), 'ice', 0, .5, -2.6], [torus(.24, .05, 6, 20), 'ice', 0, .5, -3.3], [G.cyl(.16, .16, .9, 12), 0x1f3fb8, 0, .95, -.6, Math.PI / 2], [G.cyl(.13, .13, .05, 12), 'coral', 0, .95, -1.07, Math.PI / 2]]],
  incendiario: s => [s.g, [0, 1, 2].flatMap(i => { const a = i * TAU / 3 + .5, x = Math.sin(a), z = Math.cos(a); return [[G.cap(.34, .8, 5, 14), 0xb8401c, x * 1.75, .95, z * 1.75], [torus(.36, .06, 6, 20), 'coral', x * 1.75, .8, z * 1.75, Math.PI / 2], [G.cone(.2, .7, 7), 'hot', x * 1.75, 1.95, z * 1.75]]; })],
  grappolo: s => [s.g, [0, 1, 2, 3].flatMap(i => { const a = i * TAU / 4 + .785, x = Math.sin(a), z = Math.cos(a); return [[G.box(.75, .3, .75), 0x1f3fb8, x * 1.8, .7, z * 1.8, 0, a], ...[[0, 0], [.2, .55], [-.2, .55]].map(([k, y]) => [G.ball(.24, 2), k ? 'coral' : 0x1b2329, x * 1.8 + z * k * 1.2, 1.05 + y * .5, z * 1.8 - x * k * 1.2])]; })],
  profondo: s => [s.g, Array.from({ length: 7 }, (_, i) => { const a = i * TAU / 7, h = 1.6 + i % 3 * .7; return [G.cone(.34, h, 5), 'gelido', Math.sin(a) * 1.7, h * .42, Math.cos(a) * 1.7, Math.cos(a) * .3, 0, -Math.sin(a) * .3]; })],
  scariche: s => [s.g, [0, 1, 2].flatMap(i => { const a = i * TAU / 3 + .5, x = Math.sin(a) * 1.7, z = Math.cos(a) * 1.7; return [[G.cyl(.12, .2, 3, 10), 0x1b2329, x, 1.5, z], ...[1.7, 2.1, 2.5].map(y => [torus(.3, .07, 6, 20), 0xc8874a, x, y, z, Math.PI / 2]), [G.ball(.28, 2), 'ice', x, 3.2, z]]; })],
};
function addobba(s) { const f = FREGI[s.via]; if (!f) return; const [a, pezzi] = f(s); a.add(fondi('fregio-' + s.via, () => pezzi)); }
