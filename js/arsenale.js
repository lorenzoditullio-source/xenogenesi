// L'arsenale: punti, armi dell'esploratrice e dei soldati, potenziamenti. Qui si cambiano i numeri

/* ogni ragno abbattuto dà i punti scritti in specie.js: nelle caverne valgono il doppio, i piccoli partoriti da una Covatrice non ne danno */
/* danno: colpi tolti   ogni: secondi fra uno sparo e l'altro   colpi: proiettili insieme   largo: apertura del ventaglio
   vel, vita: metri al secondo e secondi di volo   passa: attraversa i ragni   peso: cade come una granata   scoppio: raggio in metri */
const ARMI = {
  raggio: { nome: 'Raggio', costo: 0, danno: 1, ogni: .2, colpi: 1, largo: 0, vel: 40, vita: 1.4, tinta: COL.ice, dice: 'Veloce e preciso, buono in ogni situazione.' },
  ventaglio: { nome: 'Ventaglio', costo: 25, danno: .8, ogni: .75, colpi: 7, largo: .16, vel: 38, vita: .3, tinta: 0xffc45a, dice: 'Sette colpi insieme. Devastante da vicino, inutile da lontano.' },
  lancia: { nome: 'Lancia', costo: 40, danno: 5, ogni: .95, colpi: 1, largo: 0, vel: 75, vita: .8, passa: true, tinta: 0x9a7bff, dice: 'Un colpo lento e potente che attraversa tutti i ragni in fila.' },
  granate: { nome: 'Granate', costo: 60, danno: 4, ogni: 1.1, colpi: 1, largo: 0, vel: 24, vita: 2.4, peso: 15, scoppio: 3.4, tinta: COL.acid, dice: 'Scoppiano e colpiscono tutto il gruppo. Volano ad arco.' },
};
/* portata in metri */
const DOTAZIONI = {
  fucile: { nome: 'Fucile', costo: 0, danno: 1, ogni: .5, portata: 9, tinta: 0x5fa9bd, dice: 'L’arma di partenza, equilibrata.' },
  fiamme: { nome: 'Lanciafiamme', costo: 30, danno: .7, ogni: .25, portata: 6, cono: .55, tinta: 0xff7a24, dice: 'Brucia tutti i ragni davanti, ma da vicino.' },
  precisione: { nome: 'Precisione', costo: 35, danno: 4, ogni: 1.7, portata: 16, tinta: 0x9a7bff, dice: 'Pochi colpi pesanti, da molto lontano.' },
  razzi: { nome: 'Razzi', costo: 55, danno: 3, ogni: 1.9, portata: 11, scoppio: 2.8, tinta: 0xc8f02c, dice: 'Lo scoppio colpisce i ragni vicini fra loro.' },
};
const COSTI = [15, 30, 50];   // primo, secondo, terzo livello
const MIGLIORIE = {
  potenza: { di: 'mie', nome: 'Potenza', dice: 'Ogni livello: colpi più forti di un quarto.' },
  cadenza: { di: 'mie', nome: 'Cadenza', dice: 'Ogni livello: spari più in fretta.' },
  armatura: { di: 'mie', nome: 'Armatura', dice: 'Ogni livello: una cella di energia in più.' },
  mira: { di: 'loro', nome: 'Addestramento', dice: 'Ogni livello: tutte le truppe colpiscono un quarto più forte.' },
  corazza: { di: 'loro', nome: 'Corazza', dice: 'Ogni livello: tutte le truppe resistono un quarto in più.' },
  torrette: { di: 'loro', nome: 'Munizioni', dice: 'Ogni livello: torrette, mortai e bastione colpiscono un terzo più forte.' },
};
/* mie, loro: armi già sbloccate    arma: in mano    dota: quella dei prossimi soldati
   strade: quella scelta per ogni arma    aperte: quelle già pagate    titani: abbattuti, ognuno porta un'ambra (vedi strade.js) */
const AR = {}, nuovoAR = () => ({ punti: 0, mie: ['raggio'], loro: ['fucile'], arma: 'raggio', dota: 'fucile', strade: Object.fromEntries(Object.keys(ARMI).map(k => [k, ''])), aperte: [], titani: 0, liv: Object.fromEntries(Object.keys(MIGLIORIE).map(k => [k, 0])) });
Object.assign(AR, nuovoAR());
const forza = k => 1 + AR.liv[k] * .25, ritmo = () => 1 - AR.liv.cadenza * .13;

/* morta la Matriarca lo sciame si spegne da solo e non dà più punti; sempre: vale comunque */
function guadagna(n, sempre) { if (!n || Q.won && mondo == 1 && !sempre) return; AR.punti += n; mostraPunti(); if (AR.mie.length + AR.loro.length < 3 && AR.punti >= 25) tell('arsenale', 'Hai punti da spendere: apri l’Arsenale, in alto, e scegli una nuova arma.', 7); }
const premiale = (b, k = 1) => guadagna(b.mother ? 0 : Math.round((b.s.punti ?? 2) * k * (ha('tavola') ? 1.5 : 1)));
/* cambia l'arma in mano, se è sbloccata */
function impugna(k) {
  if (!AR.mie.includes(k)) return; const nuova = k != AR.arma; AR.arma = k; for (const q in pezziArma) pezziArma[q].visible = q == k; $('arma').innerHTML = `${ico(k)}<span>${ARMI[k].nome}</span>`; $('arma').hidden = AR.mie.length < 2; if (nuova) { H.cd = Math.max(H.cd, .18); tone(.09, .12, 500, 900, 'square'); }
}
const scorri = (n = 1) => { const l = Object.keys(ARMI).filter(k => AR.mie.includes(k)); impugna(l[(l.indexOf(AR.arma) + n + l.length) % l.length]); };
/* mette un'arma in mano a un fante */
function arma(u, k) {
  u.arma = k; const g = u.g; g.material.u.uRim.value.set(DOTAZIONI[k].tinta); if (g.pezzo) { g.B.arma.remove(g.pezzo); g.pezzo = null; } if (k == 'fucile') return;
  const [f, y, z] = { fiamme: [G.cyl(.085, .05, .3, 10), 1.24, -.98], precisione: [G.cyl(.02, .028, .75, 8), 1.24, -1.25], razzi: [G.cyl(.11, .11, .95, 12), 1.55, -.2] }[k], x = k == 'razzi' ? .3 : .17, o = g.pezzo = new T.Mesh(f, k == 'razzi' ? M.cobalt : M.dark); o.rotation.x = -Math.PI / 2; o.position.set(x - u.g.A.u.arm[0], y - u.g.A.u.arm[1], z - u.g.A.u.arm[2]); o.castShadow = !coarse; g.B.arma.add(o);
}
/* la ricevono i fanti scelti, o tutti se non ce n'è uno scelto; i prossimi nascono già così */
function assegna(k) { if (!AR.loro.includes(k)) return; AR.dota = k; const f = crew.filter(u => u.tipo == 'fante'), s = f.filter(u => u.sel); for (const u of s.length ? s : f) arma(u, k); if (!terraMia()) comanda('dota', k, (s.length ? s : f).map(u => u.id)); }

/* compra ciò che manca, oppure usa ciò che c'è. Vero se è cambiato qualcosa */
function scegliArma(di, k) {
  const a = (di == 'mie' ? ARMI : DOTAZIONI)[k]; if (!AR[di].includes(k)) { if (AR.punti < a.costo) return false; AR.punti -= a.costo; AR[di].push(k); suonaAcquisto(); }
  di == 'mie' ? impugna(k) : assegna(k); return true;
}
function migliora(k) {
  const l = AR.liv[k], c = COSTI[l]; if (c === undefined || AR.punti < c) return false; AR.punti -= c; rafforza(() => AR.liv[k]++); suonaAcquisto();
  if (k == 'armatura') { H.hp++; tanks(); } return true;
}
const suonaAcquisto = () => [440, 660, 990].forEach((f, i) => setTimeout(() => tone(.4, .11, f, f, 'triangle'), i * 80));
function resetArsenale(s) {
  const n = nuovoAR(), sano = (l, m, d) => Array.isArray(l) ? [d, ...l.filter(k => k != d && Object.hasOwn(m, k))] : [d];
  if (s) { n.titani = Math.max(0, Math.floor(s.titani) || 0); if (Array.isArray(s.aperte)) n.aperte = [...new Set(s.aperte)].filter(v => Object.hasOwn(VARIANTI, v)); for (const k in n.strade) if (n.aperte.includes(s.strade?.[k]) && Object.hasOwn(STRADE[k], s.strade[k])) n.strade[k] = s.strade[k]; n.punti = Math.max(0, Math.floor(s.punti) || 0); n.mie = sano(s.mie, ARMI, 'raggio'); n.loro = sano(s.loro, DOTAZIONI, 'fucile'); if (n.mie.includes(s.arma)) n.arma = s.arma; if (n.loro.includes(s.dota)) n.dota = s.dota; for (const k in n.liv) n.liv[k] = clamp(Math.floor(s.liv?.[k]) || 0, 0, COSTI.length); }
  Object.assign(AR, n); impugna(AR.arma); mostraPunti();
}

/* l'arma scelta si vede in fondo al braccio: un pezzo per ognuna, agganciato all'osso */
const pezziArma = {
  ventaglio: new T.Mesh(G.cyl(.15, .075, .2, 12), M.dark), lancia: new T.Mesh(G.cyl(.022, .04, .52, 8), M.ice), granate: new T.Mesh(G.cyl(.125, .125, .24, 14), M.cobalt),
};
function monta(g) { for (const [k, y] of [['ventaglio', .55], ['lancia', .72], ['granate', .46]]) { const o = pezziArma[k]; o.position.y = y; o.visible = false; o.castShadow = !coarse; g.B.braccio1.add(o); } }

/* ---------- la schermata ---------- */
const mostraPunti = () => { $('punti').textContent = AR.punti; };
function disegnaArsenale() {
  $('spendi').innerHTML = `<span>${AR.punti} ${AR.punti == 1 ? 'punto' : 'punti'}</span><span>${foto('ambra')}${ambre(ambra())}</span>`; const stato = c => AR.punti < c ? `Mancano ${c - AR.punti} punti` : `Sblocca con ${c} punti`;
  for (const di of ['mie', 'loro']) {
    const usata = di == 'mie' ? AR.arma : AR.dota, m = di == 'mie' ? ARMI : DOTAZIONI;
    $(di).innerHTML = Object.entries(m).map(([k, a]) => { const mia = AR[di].includes(k), in_uso = mia && usata == k; return `<button data-arma="${k}" aria-pressed="${in_uso}" class="${mia || AR.punti >= a.costo ? '' : 'manca'}">${foto(k)}<b>${a.nome}</b><span>${a.dice}</span><em>${in_uso ? 'In uso' : mia ? di == 'mie' ? 'Usa' : 'Assegna' : stato(a.costo)}</em></button>${di == 'mie' && in_uso ? vieArma(k) : ''}`; }).join('')
      + Object.entries(MIGLIORIE).filter(([, a]) => a.di == di).map(([k, a]) => { const l = AR.liv[k], c = COSTI[l]; return `<button data-migliora="${k}" class="${c === undefined ? 'fatto' : AR.punti < c ? 'manca' : ''}">${foto(k)}<b>${a.nome}<i aria-label="livello ${l} di ${COSTI.length}">${COSTI.map((_, i) => `<u class="${i < l ? 'si' : ''}"></u>`).join('')}</i></b><span>${a.dice}</span><em>${c === undefined ? 'Al massimo' : AR.punti < c ? `Mancano ${c - AR.punti} punti` : `Migliora con ${c} punti`}</em></button>`; }).join('');
  }
  const n = crew.filter(u => u.tipo == 'fante' && u.sel).length; $('achi').textContent = n ? `L’arma va ai ${n > 1 ? `${n} soldati scelti` : 'soldati scelti'} e ai prossimi che addestri.` : 'L’arma va a tutti i soldati e ai prossimi che addestri.';
}
function apriArsenale() {
  if (SF.on || fermo || pagina >= 0 || C.over || trans > 0 || H.down > 0 || !$('win').hidden || !$('epoch').hidden) return; fermo = 'arsenale'; for (const k in keys) keys[k] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock();
  disegnaArsenale(); $('arsenale').hidden = false; $('arsenale').scrollTop = 0; document.activeElement?.blur();
}
function chiudiArsenale() { if (fermo != 'arsenale') return; fermo = ''; $('arsenale').hidden = true; document.activeElement?.blur(); salva(); }
$('apriArs').onclick = apriArsenale; $('chiudiArs').onclick = chiudiArsenale;
for (const di of ['mie', 'loro']) $(di).onclick = e => { const b = e.target.closest('button'); if (!b) return; const { arma: a, migliora: m, via: v } = b.dataset; if (v ? prendiVia(AR.arma, v) : a ? scegliArma(di, a) : migliora(m)) { mostraPunti(); disegnaArsenale(); $(di).querySelector(v ? `[data-via=${v}]` : a ? `[data-arma=${a}]` : `[data-migliora=${m}]`).focus({ preventScroll: true }); } else tone(.16, .1, 190, 120, 'square'); };
addEventListener('keydown', e => { if (fermo != 'arsenale' || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (['Escape', 'KeyR'].includes(e.code) && !e.repeat) { e.preventDefault(); chiudiArsenale(); } }, true);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code == 'KeyR') return apriArsenale(); if (view != 'cave') return;
  if (e.code == 'KeyQ') scorri(); else if (/^Digit[1-4]$/.test(e.code)) impugna(Object.keys(ARMI)[e.code[5] - 1]);
});
$('arma').onpointerdown = e => { e.stopPropagation(); scorri(); }; $('arma').oncontextmenu = e => e.preventDefault();
