// Gli edifici della colonia: che cosa fanno, quanto costano, come crescono di livello. Qui si cambiano i numeri

/* r: ingombro in metri   alto: altezza, per toccarli con il dito   costo: cristalli per ogni livello (0: c'è dall'inizio oppure arriva con l'epoca)
   nucleo: livello del Nucleo che serve   max: quanti se ne possono avere   difesa: conta fra le difese, che il Nucleo regge fino a un certo numero
   gli altri campi hanno un valore per livello. Quelli elencati in VOCI compaiono nella scheda */
const EDIFICI = {
  hub: { nome: 'Nucleo', r: 5.8, alto: 8, costo: [0, 250, 450], danni: [0, 25, 45], ripara: [0, .06, .15], difese: [6, 10, 16], sblocca: ['', 'raggio orbitale e rinforzi', 'lo scudo'], dice: 'Il cuore della colonia. Se cade, si riparte dall’ondata persa.' },
  barracks: { nome: 'Caserma', r: 3.6, alto: 4, costo: [0, 180, 320], vita: [0, 0, 40], sblocca: ['', 'Medico e Camminatore', ''], dice: 'Da qui escono le truppe.' },
  extractor: { nome: 'Estrattore', r: 1.8, alto: 4, costo: [75, 100, 180], resa: [2.2, 3.7, 5.8], dice: 'Raccoglie i cristalli azzurri.' },
  turret: { nome: 'Torretta', r: 1.5, alto: 3, costo: [100, 100, 180], difesa: true, danno: [2, 3.8, 6.5], portata: [13, 15, 17], dice: 'Spara da sola ai ragni che si avvicinano.' },
  infermeria: { nome: 'Infermeria', r: 2.4, alto: 3, costo: [120, 110, 190], max: 2, cura: [1, 1.7, 2.6], portata: [10, 12, 14], ripara: [.08, .14, .22], dice: 'Cura le truppe vicine e ripara la colonia.' },
  mortaio: { nome: 'Mortaio', r: 1.8, alto: 2.6, costo: [150, 130, 220], difesa: true, nucleo: 2, danno: [4, 7, 11], portata: [24, 26, 29], scoppio: [3, 3.5, 4.2], dice: 'Colpisce da lontano gruppi interi. Non spara sotto gli 8 metri.' },
  gelo: { nome: 'Pilone', r: 1.5, alto: 5, costo: [110, 90, 150], difesa: true, nucleo: 2, lento: [40, 50, 60], portata: [8, 9.5, 11], dice: 'Gela il terreno intorno e rallenta i ragni.' },
  radar: { nome: 'Radar', r: 2.2, alto: 5, costo: [120, 140, 220], max: 1, ritardo: [8, 16, 25], vede: [22, 30, 38], squadre: [1, 2, 3], dice: 'Mostra quali ragni arrivano, dirada la tempesta e guida le spedizioni.' },
  militare: { nome: 'Bastione', r: 3, alto: 6, costo: [0, 240, 400], danno: [5, 8.5, 14], portata: [20, 22, 24], dice: 'La grande torre della via militare.' },
  scientifica: { nome: 'Osservatorio', r: 3, alto: 7, costo: [0, 220, 380], resaPiu: [50, 75, 110], dice: 'Studia il pianeta: gli estrattori rendono di più.' },
  simbiosi: { nome: 'Germoglio', r: 3, alto: 6, costo: [0, 220, 380], pace: [25, 33, 42], dice: 'Parla allo sciame: una parte dei ragni non attacca più.' },
};
/* come si legge un valore nella scheda: parola, unità */
const VOCI = {
  danno: ['Danno', ''], portata: ['Portata', ' m'], scoppio: ['Scoppio', ' m'], resa: ['Cristalli', ' al secondo'], cura: ['Cura', ' al secondo'], lento: ['Rallenta', '%'], ritardo: ['Ondate più lente', '%'], vede: ['Vede fino a', ' m'], squadre: ['Spedizioni insieme', ''],
  danni: ['Danni in meno', '%'], vita: ['Vita delle truppe', '% in più'], resaPiu: ['Estrattori', '% in più'], pace: ['Ragni in meno', '%'], ripara: ['Ripara', '% al secondo'], difese: ['Difese', ''],
};
const MASSIMO = 3, PER_VENA = 3;                                                 // livelli di un edificio, estrattori per ogni giacimento
const virgola = n => String(n).replace('.', ',');
/* valore di un edificio al suo livello, o a un altro; al massimo conta anche la strada scelta */
const val = (s, k, l = s.liv) => (l == MASSIMO && viaDi(s)?.[k]) || (EDIFICI[s.kind][k]?.[l - 1] ?? 0);

/* ---------- le truppe che si addestrano ---------- */
const TRUPPE = {
  fante: { nome: 'Soldato', costo: 50, vita: 9, dice: 'Nuovo soldato: esce dalla caserma e raggiunge la squadra.' },
  medico: { nome: 'Medico', costo: 70, vita: 8, caserma: 2, cura: 2, portata: 7, dice: 'Medico in arrivo: segue la squadra e cura chi è ferito.' },
  camminatore: { nome: 'Camminatore', costo: 130, vita: 24, caserma: 2, dice: 'Camminatore in arrivo: spara lontano e regge molti colpi.' },
};

/* ---------- i modelli ---------- */
const torus = (r, t, a = 6, b = 40, arc) => new T.TorusGeometry(r, t, a, b, arc), metallo = mat(0xffffff, { kind: 'metal', vertexColors: true, metalness: .45 }), stampi = {};
Object.assign(M, {
  menta: glow(0x4dffb0, 2), gelido: mat(0xaee8ff, { emissive: 0x2a9fd0, emissiveIntensity: 1.2, roughness: .1, flatShading: true }), piatto: mat(COL.bone, { side: 2, kind: 'metal', metalness: .4 }),
  brina: new T.MeshBasicMaterial({ color: 0x9fe6ff, side: 2, transparent: true, opacity: .55, depthWrite: false }), velo: new T.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: .1, depthWrite: false }),
});
/* tutti i pezzi fermi di un edificio in un disegno solo, più uno per ogni colore di luce. Gli edifici uguali usano la stessa forma.
   pezzi: [forma, colore, x, y, z, rx, ry, rz]; con il nome di una luce di M al posto del colore il pezzo è acceso */
function fondi(chiave, pezzi) {
  let s = stampi[chiave]; if (!s) { s = stampi[chiave] = { metallo: [] }; for (const q of pezzi()) typeof q[1] == 'string' ? (s[q[1]] ??= []).push([q[0], 0xffffff, ...q.slice(2)]) : s.metallo.push(q); for (const k in s) s[k] = s[k].length ? fuse(s[k]) : null; }
  const g = new T.Group(); for (const k in s) if (s[k]) add(g, s[k], k == 'metallo' ? metallo : M[k]).castShadow = k == 'metallo'; return g;
}
const build = (() => {
  const B = COL.bone, K = COL.cobalt, D = 0x1b2329, S = 0x5b6970, X = Math.PI / 2;
  /* n copie intorno al centro: f(seno, coseno, angolo, indice) dà i pezzi di una */
  const giro = (n, f, da = 0) => Array.from({ length: n }, (_, i) => { const a = da + i / n * TAU; return f(Math.sin(a), Math.cos(a), a, i); }).flat(), lati = f => [-1, 1].flatMap(f), se = (c, f) => c ? f() : [];
  const torre = (l, k = 1) => {   // la stessa macchina per la torretta e, più grande, per il bastione
    const y = [1.8, 1.95, 2.35][l - 1], g = fondi('torre' + l, () => [
      [G.cyl(1, 1.45, .8, 8), B, 0, .4, 0], [G.cyl(.5, .7, y - 1.1, 12), D, 0, .8 + (y - 1.1) / 2, 0],
      ...se(l > 1, () => [[torus(.92, .06, 6, 32), 'ice', 0, .86, 0, X], ...giro(4, (x, z, a) => [[G.box(.42, .95, .7), K, x * 1.15, .55, z * 1.15, 0, a], [G.box(.2, .5, .5), D, x * 1.38, .4, z * 1.38, 0, a]], .785)]),
      ...se(l > 2, () => [[G.cyl(.78, .95, .5, 8), B, 0, 1.12, 0], ...giro(4, (x, z, a) => [[G.box(.3, .9, .3), B, x * .8, 1.15, z * .8, 0, a], [G.ball(.09, 1), 'coral', x * .84, 1.66, z * .84]])]),
    ]);
    const h = g.head = fondi('testa' + l, () => [
      [G.cap([.48, .52, .58][l - 1], [.4, .5, .55][l - 1], 6, 16), K, 0, 0, 0, X], [G.box(.5, .08, .3), 'coral', 0, [.45, .5, .56][l - 1], -.2],
      ...se(l > 1, () => lati(s => [[G.cyl(.3, .3, .24, 16), D, s * .6, -.02, .24, 0, 0, X], [G.box(.12, .5, .85), B, s * .53, .16, -.1]])),
      ...se(l > 2, () => [[G.box(.95, .46, .8), B, 0, .84, .18], [G.box(1, .1, .86), K, 0, 1.1, .18], ...[-.28, 0, .28].flatMap(x => [.73, .95].map(q => [G.cyl(.1, .1, .05, 10), 'coral', x, q, -.235, X]))]),
    ]); h.position.y = y; g.add(h);
    const canna = (x, dy, r, n) => [[G.cyl(r, r * 1.4, n, 12), D, x, dy, -.15 - n / 2, X], [G.cyl(r * 1.5, r * 1.5, .22, 12), B, x, dy, -.15 - n, X]], n = [1.7, 2, 2.2][l - 1];
    const c = g.guns = fondi('canne' + l, () => [...lati(s => canna(s * [.36, .36, .3][l - 1], .05, [.1, .13, .12][l - 1], n)), ...se(l > 1, () => lati(s => [[torus(.19, .03, 5, 16), 'ice', s * [.36, .36, .3][l - 1], .05, -.35 - n * .55]])), ...se(l > 2, () => lati(s => canna(s * .72, -.1, .1, 1.8)))]);
    h.add(c); g.bocca = [y + .05, .3 + n]; g.scale.setScalar(k); return g;
  };
  return {
    hub(l = 1) {
      return fondi('hub' + l, () => [
        [G.cyl(4.3, 5, 1.1, 12), B, 0, .55, 0], [G.cyl(3.5, 3.9, .7, 12), D, 0, 1.4, 0], [torus(3.62, .07, 6, 48), 'ice', 0, 1.45, 0, X], [new T.SphereGeometry(3.1, 36, 14, 0, TAU, 0, X), B, 0, 1.6, 0], [torus(2.72, .13, 8), K, 0, 3.1, 0, X],
        ...giro(6, (x, z, a, i) => [[torus(3.14, .13, 6, 14, 1.4), K, 0, 1.6, 0, 0, a], [G.box(1.7, 1.7, 2.1), B, x * 4.7, .85, z * 4.7, 0, a], [G.box(1.9, .25, 2.3), K, x * 4.7, 1.75, z * 4.7, 0, a], [G.box(1, .5, .08), i % 2 ? 'ice' : 'coral', x * 5.77, .95, z * 5.77, 0, a], [G.cyl(.07, .1, 1.6 + i % 3 * .5, 8), D, x * 4.5, 2.6, z * 4.5]]),
        [G.cyl(.55, .85, 1.3), K, 0, 5, 0], [G.cyl(.05, .12, 3, 8), D, 0, 6.9, 0], [G.ball(.42), 'ice', 0, 5.9, 0], [G.ball(.13), 'coral', 0, 8.4, 0],
        /* secondo livello: contrafforti con gli emettitori dello scudo. Terzo: la corona e il faro */
        ...se(l > 1, () => giro(6, (x, z, a) => [[G.box(.75, 2.5, 1.3), K, x * 4.65, 1.25, z * 4.65, 0, a], [G.box(.5, 1.3, .7), B, x * 4.55, 2.9, z * 4.55, .25 * z, 0, -.25 * x], [G.ball(.3, 2), 'ice', x * 4.4, 3.75, z * 4.4], [G.box(.3, .9, .06), 'coral', x * 5.32, 1.3, z * 5.32, 0, a]], TAU / 12)),
        ...se(l > 1, () => [[torus(3.3, .2, 8, 48), K, 0, 2.15, 0, X], [torus(3.42, .05, 6, 48), 'coral', 0, 2.36, 0, X]]),
        ...se(l > 2, () => [...giro(6, (x, z, a) => [[loft([[x * 4.4, 3.8, z * 4.4, .16], [x * 4.1, 5.4, z * 4.1, .15], [x * 2.6, 6.7, z * 2.6, .13], [x * .7, 6.9, z * .7, .1]], 14, 8), B]], TAU / 12), [torus(3.55, .14, 8, 60), K, 0, 5.95, 0, X], [torus(3.55, .05, 6, 60), 'ice', 0, 6.12, 0, X], [G.cyl(.5, .7, 1.6, 12), K, 0, 6.9, 0], [G.ball(.75, 3), 'ice', 0, 8.3, 0], [G.cyl(.05, .1, 1.8, 8), D, 0, 9.6, 0], [G.ball(.16, 2), 'coral', 0, 10.6, 0]]),
      ]);
    },
    extractor(l = 1) {
      const g = fondi('extractor' + l, () => [
        [G.cyl(1.5, 1.8, .35, 8), D, 0, .17, 0], ...giro(3, (x, z) => [[loft([[x * 1.7, 0, z * 1.7, .2], [x * 1.5, 1.8, z * 1.5, .15], [x * .6, 3.3, z * .6, .17]], 10, 8), B]]),
        [G.cyl(.7, .95, .9), K, 0, 3.3, 0], [torus(.85, .06, 6, 28), 'ice', 0, 3.2, 0, X], [G.ball(.2), 'coral', 0, 3.95, 0],
        ...se(l > 1, () => [[G.cyl(.5, .5, 1.5, 16), B, -1.05, 1, -1.05], [G.sph(.5, 14, 8), K, -1.05, 1.75, -1.05], [torus(.52, .05, 5, 20), 'ice', -1.05, 1.15, -1.05, X], [loft([[-1.05, 2.1, -1.05, .1], [-.95, 2.75, -.95, .1], [-.5, 3.1, -.5, .1]], 8, 7), D], [torus(1.12, .09, 6, 32), K, 0, 2.55, 0, X], [torus(1.13, .045, 6, 32), 'ice', 0, 2.72, 0, X]]),
        ...se(l > 2, () => [[G.cyl(.5, .5, 1.5, 16), B, 1.15, 1, -.95], [G.sph(.5, 14, 8), K, 1.15, 1.75, -.95], [torus(.52, .05, 5, 20), 'ice', 1.15, 1.15, -.95, X], [G.cyl(.55, .75, .7), B, 0, 4.05, 0], [G.cyl(.35, .5, .5), K, 0, 4.6, 0], [G.ball(.26, 2), 'coral', 0, 5, 0], ...giro(3, (x, z, a) => [[G.box(.1, .8, .6), K, x * .72, 4.1, z * .72, 0, a]], .5), ...[[.55, .85, .5], [0, 1.15, .62], [-.55, .8, .45]].map(([x, h, z]) => [G.cone(.2, h, 5), 'crystal', x, .3 + h / 2, z + .7])]),
      ]); g.spin = add(g, G.cone([.55, .62, .7][l - 1], 2.7, 6), M.dark, 0, 1.6, 0, Math.PI); g.giri = [4, 5.5, 7][l - 1]; return g;
    },
    barracks(l = 1) {
      return fondi('barracks' + l, () => [
        [G.box(6, .4, 4.8), D, 0, .2, 0], [G.cyl(2, 2.1, 5.2, 28), B, 0, 1.5, 0, 0, 0, X], [G.box(5, 1.5, 4), B, 0, .95, 0], ...[-2.4, 0, 2.4].map(x => [torus(2.1, .17, 8, 28, Math.PI), K, x, 1.5, 0, 0, X]),
        [G.box(2, 1.6, .3), D, -1.2, 1, 2.05], [G.box(2, .1, .1), 'coral', -1.2, 1.9, 2.2], ...[.7, 1.3, 1.9].map(x => [G.box(.4, .3, .08), 'ice', x, 1.3, 2.04]), ...lati(s => [[G.cyl(.25, .3, 1), D, s * 1.5, 3.7, -.4]]),
        /* secondo livello: il ponte di comando. Terzo: la torre con il faro e le insegne */
        ...se(l > 1, () => [[G.box(3.1, .9, 2.1), B, 0, 3.9, .1], [G.box(3.3, .18, 2.3), K, 0, 4.42, .1], ...[-1, 0, 1].map(x => [G.box(.7, .32, .06), 'ice', x, 3.95, 1.17]), ...lati(s => [[G.box(.6, 1.9, 1.1), K, s * 2.75, 1.1, 1.75], [G.box(.3, .12, .06), 'coral', s * 2.75, 1.8, 2.32]]), [G.cyl(.05, .08, 1.9, 6), D, 1.2, 5.3, -.5], [G.ball(.12, 1), 'coral', 1.2, 6.3, -.5]]),
        ...se(l > 2, () => [[G.cyl(.8, 1, 2.3, 8), B, -.8, 5.4, -.1], [G.cyl(1.05, 1.05, .22, 8), K, -.8, 6.6, -.1], [torus(.86, .07, 6, 28), 'ice', -.8, 6.15, -.1, X], [G.ball(.34, 2), 'ice', -.8, 6.95, -.1], ...lati(s => [[G.box(.05, 1.6, .7), K, s * 2.95, 3.3, 1.5], [G.box(.06, .3, .5), 'coral', s * 2.97, 3.6, 1.5], [G.cyl(.05, .05, 2.4, 6), D, s * 2.95, 3.1, 1.12]])]),
      ]);
    },
    turret: (l = 1) => torre(l),
    militare(l = 1) {   // la stessa torre, molto più grande, sopra una piattaforma con gli speroni
      const g = fondi('bastione' + l, () => [
        [G.cyl(3, 3.5, .5, 6), D, 0, .25, 0], [G.cyl(2.7, 3, .9, 6), B, 0, .9, 0], [torus(2.75, .07, 6, 6), 'coral', 0, 1.36, 0, X, 0, TAU / 12],
        ...giro(6, (x, z, a) => [[G.box(.9, 1.5, .6), K, x * 2.95, .8, z * 2.95, 0, a], [G.box(.5, .16, .08), 'ice', x * 3.27, 1.15, z * 3.27, 0, a]], TAU / 12),
        ...se(l > 1, () => giro(3, (x, z, a) => [[G.cyl(.42, .55, 2.2, 8), B, x * 2.75, 1.5, z * 2.75], [G.cyl(.52, .52, .2, 8), K, x * 2.75, 2.65, z * 2.75], [G.ball(.2, 2), 'coral', x * 2.75, 2.9, z * 2.75]])),
        ...se(l > 2, () => giro(3, (x, z, a) => [[G.box(1.5, 1.9, .3), B, x * 3.15, 1.35, z * 3.15, 0, a], [G.box(1.6, .2, .4), K, x * 3.15, 2.35, z * 3.15, 0, a], [G.box(.9, .12, .06), 'ice', x * 3.32, 1.7, z * 3.32, 0, a]], TAU / 6)),
      ]), k = [1.75, 1.85, 1.95][l - 1], t = torre(l, k); t.position.y = 1; g.add(t); g.head = t.head; g.guns = t.guns; g.bocca = [t.bocca[0] * k + 1, t.bocca[1] * k]; return g;
    },
    infermeria(l = 1) {
      const croce = (x, y, z, k, rx = 0) => [[G.box(.9 * k, .28 * k, .08), 'menta', x, y, z, rx], [G.box(.28 * k, .9 * k, .08), 'menta', x, y, z, rx]];
      return fondi('infermeria' + l, () => [
        [G.cyl(2.2, 2.5, .4, 16), D, 0, .2, 0], [G.cyl(1.8, 1.9, .9, 24), B, 0, .85, 0], [new T.SphereGeometry(1.8, 28, 9, 0, TAU, 0, X), B, 0, 1.28, 0], [torus(1.86, .1, 8, 40), K, 0, 1.3, 0, X], [torus(1.93, .045, 6, 40), 'menta', 0, .62, 0, X],
        [G.box(1.1, 1.3, .5), B, 0, .95, 1.75], [G.box(1.24, .16, .6), K, 0, 1.66, 1.76], [G.box(.7, .95, .06), D, 0, .85, 2.01], ...croce(0, 2.68, 1.17, 1.35, -.87),
        ...se(l > 1, () => lati(s => [[G.cap(.62, .8, 6, 16), B, s * 1.95, .8, -.2, X], [torus(.64, .07, 6, 24), K, s * 1.95, .8, .1], [G.cyl(.36, .36, .06, 16), 'menta', s * 1.95, .8, .82, X]])),
        ...se(l > 2, () => [[G.cyl(.4, .7, .6, 12), K, 0, 3.2, -.2], [G.cyl(.08, .12, 1.6, 8), D, 0, 4.2, -.2], [torus(.85, .07, 6, 36), 'menta', 0, 4.1, -.2, X], [torus(.55, .06, 6, 30), 'menta', 0, 4.65, -.2, X], [G.ball(.24, 2), 'ice', 0, 5.1, -.2], [G.cap(.55, .7, 6, 16), B, 0, .8, -2.05, 0, 0, X]]),
      ]);
    },
    mortaio(l = 1) {
      const g = fondi('mortaio' + l, () => [
        [G.cyl(1.5, 1.85, .55, 10), B, 0, .27, 0], [torus(1.4, .24, 8, 30), D, 0, .62, 0, X], ...giro(l > 1 ? 6 : 3, (x, z, a) => [[G.box(.55, .5, .35), K, x * 1.5, .62, z * 1.5, 0, a]]), ...se(l > 1, () => [[torus(1.05, .05, 6, 36), 'ice', 0, .72, 0, X]]),
        ...se(l > 2, () => giro(3, (x, z, a) => [[G.cyl(.09, .09, 1.1, 8), S, x * 1.55, 1.1, z * 1.55], [G.ball(.13, 1), 'coral', x * 1.55, 1.7, z * 1.55]], TAU / 6)),
      ]), h = g.head = fondi('sella' + l, () => [[G.cyl(.85, .95, .3, 16), D, 0, 0, 0], ...lati(s => [[G.box(.22, 1.1, .9), K, s * (l > 2 ? .82 : .58), .5, .05], [G.cyl(.2, .2, .12, 12), B, s * (l > 2 ? .95 : .7), .75, 0, 0, 0, X]]), ...se(l > 1, () => [[G.box(1, .5, .5), B, 0, .35, .85], ...[-1, 0, 1].map(i => [G.cap(.1, .22, 4, 10), 'coral', i * .3, .72, .85])])]);
      h.position.y = .8; g.add(h); const n = [1.9, 2.1, 2.3][l - 1], r = [.36, .42, .34][l - 1], a = .72, tubo = x => { const p = (d, dy = 0) => [x, .7 + Math.cos(a) * d, -Math.sin(a) * d]; return [[G.cyl(r, r * 1.18, n, 18), B, ...p(n * .32), -a], [G.cyl(r * 1.2, r * 1.2, .24, 18), K, ...p(n * .82), -a], [G.cyl(r * .78, r * .78, .05, 16), 'coral', ...p(n * .88), -a], [G.cyl(r * 1.25, r * 1.1, .5, 18), D, ...p(-n * .2), -a], ...se(l > 1, () => [[torus(r * 1.16, .05, 6, 24), 'ice', ...p(n * .5), X - a]])]; };
      h.add(g.guns = fondi('tubi' + l, () => l > 2 ? lati(s => tubo(s * .4)) : tubo(0))); g.bocca = [2.6, 1.3]; return g;
    },
    gelo(l = 1) {
      const y = [3.9, 4.3, 4.8][l - 1], g = fondi('gelo' + l, () => [
        [G.cyl(1.2, 1.55, .5, 8), D, 0, .25, 0], [loft([[0, .3, 0, .95], [0, 1.2, 0, .55], [0, 2.4, 0, .38], [0, y - .85, 0, .5]], 12, 12), B], ...giro(3, (x, z, a) => [[G.box(.2, 1.7, .8), K, x * .92, 1.15, z * .92, 0, a], [G.box(.1, .9, .06), 'ice', x * 1.33, 1, z * 1.33, 0, a]]),
        ...giro(3, (x, z) => [[loft([[x * .4, y - 1, z * .4, .14], [x * 1.05, y - .5, z * 1.05, .11], [x * .85, y + .4, z * .85, .02]], 10, 7), K]]), ...Array.from({ length: l }, (_, i) => [torus(.66 + i * .1, .06, 6, 30), 'ice', 0, 1.75 + i * .5, 0, X]),
        ...se(l > 1, () => giro(3, (x, z, a) => [[G.box(.4, .5, .4), B, x * 1.2, .65, z * 1.2, 0, a], [G.cone(.22, 1, 5), 'crystal', x * 1.2, 1.35, z * 1.2]], TAU / 6)),
      ]);
      g.spin = fondi('gemma' + l, () => [[new T.OctahedronGeometry([.62, .74, .88][l - 1]), 'gelido', 0, 0, 0], ...se(l > 2, () => giro(3, (x, z) => [[new T.OctahedronGeometry(.24), 'gelido', x * 1.35, .1, z * 1.35]]))]); g.spin.position.y = y; g.giri = .9; g.add(g.spin);
      const o = add(g, new T.RingGeometry(EDIFICI.gelo.portata[l - 1] - .3, EDIFICI.gelo.portata[l - 1], 72), M.brina, 0, .2, 0, -X), q = add(g, new T.CircleGeometry(EDIFICI.gelo.portata[l - 1], 56), M.velo, 0, .19, 0, -X); o.castShadow = q.castShadow = o.receiveShadow = q.receiveShadow = false; g.alone = [o, q]; return g;
    },
    radar(l = 1) {
      const g = fondi('radar' + l, () => [
        [G.box(3.2, .4, 3.2), D, 0, .2, 0], [G.box(2.2, 1.2, 2), B, 0, 1, 0], [G.box(2.4, .2, 2.2), K, 0, 1.68, 0], [G.box(1.3, .35, .06), 'ice', 0, 1.15, 1.02], [G.box(.5, .06, .06), 'coral', -.6, .72, 1.02], [G.cyl(.26, .42, 1.5, 12), D, 0, 2.5, 0],
        ...se(l > 1, () => [[G.box(.9, .8, 1.3), B, 1.45, .8, -.2], [G.box(1, .14, 1.4), K, 1.45, 1.26, -.2], [G.cyl(.05, .08, 2.6, 6), S, 1.5, 2.5, -.5], ...[0, 1, 2].map(i => [torus(.2 + i * .07, .03, 5, 18), 'ice', 1.5, 3.5 - i * .35, -.5, X])]),
        ...se(l > 2, () => [[G.box(.9, .8, 1.3), B, -1.45, .8, -.2], [G.box(1, .14, 1.4), K, -1.45, 1.26, -.2], [G.cyl(.05, .08, 3.4, 6), S, -1.5, 2.9, -.5], [G.ball(.16, 1), 'coral', -1.5, 4.7, -.5], ...[0, 1, 2, 3].map(i => [G.box(.9 - i * .18, .05, .05), S, -1.5, 3.2 + i * .35, -.5])]),
      ]), r = [1.9, 2.2, 2.6][l - 1], u = .74, v = -.68;   // u e v: verso in cui guarda la parabola, in alto e in avanti
      g.spin = fondi('parabola' + l, () => [[G.cyl(.24, .3, .5, 10), K, 0, 0, 0], [G.box(.34, .6, .4), D, 0, .3, .1], [G.cyl(.04, .04, r * .55, 6), D, 0, .55 + u * r * .27, v * r * .27, -.74], [G.ball(.17, 2), 'coral', 0, .55 + u * r * .56, v * r * .56],
        [torus(r * .71, .08, 6, 44), K, 0, .5 + u * r * (1 - Math.cos(.78)), v * r * (1 - Math.cos(.78)), 2.4 - X], ...giro(6, (x, z, a) => { const c = q => { const w = .78 * q, e = Math.sin(w) * r * .985, h = r * (1 - Math.cos(w) * .985); return [x * e, .5 + u * h + z * e * .68, v * h + z * e * .74, .035]; }; return [[loft([c(.12), c(.5), c(1)], 6, 5), S]]; })]);
      add(g.spin, new T.SphereGeometry(r, 30, 7, 0, TAU, 0, .78), M.piatto, 0, .5 + u * r, v * r, 2.4); g.spin.position.y = 3.3; g.giri = .55; g.add(g.spin); return g;
    },
    scientifica(l = 1) {
      const g = fondi('scientifica' + l, () => [
        [G.cyl(1.9, 2.4, 2.6, 10), B, 0, 1.3, 0], [torus(2.1, .06), 'ice', 0, 1.9, 0, X], [G.cyl(.2, .5, 2.4), K, 0, 3.8, 0], [G.ball(.35), 'ice', 0, 6.4, 1.6],
        ...se(l > 1, () => giro(4, (x, z, a) => [[G.cyl(.55, .7, 1.4, 12), B, x * 2.5, .7, z * 2.5], [new T.SphereGeometry(.56, 16, 6, 0, TAU, 0, X), K, x * 2.5, 1.4, z * 2.5], [G.cyl(.1, .1, .5, 8), 'ice', x * 2.5, 2, z * 2.5]], .785)),
        ...se(l > 2, () => [[torus(3.1, .09, 6, 56), 'ice', 0, 5.2, 0, X + .25], [torus(3.5, .05, 6, 56), 'coral', 0, 5.2, 0, X - .3], ...giro(3, (x, z) => [[loft([[x * 1.6, 2.5, z * 1.6, .12], [x * 2.6, 3.7, z * 2.6, .09], [x * 3, 5.1, z * 3, .05]], 10, 7), K]])]),
      ]); add(g, new T.SphereGeometry([2.7, 2.9, 3.1][l - 1], 32, 8, 0, 7, 0, 1), M.piatto, 0, 6.6, .9, 2.4); return g;
    },
    simbiosi(l = 1) {
      const g = new T.Group(), n = [9, 13, 17][l - 1], h = [1, 1.12, 1.25][l - 1], q = stampi['simbiosi' + l] ??= (() => { const p = [], b = []; for (let i = 0; i < n; i++) { const a = i * .7, r = 1 + (i % 3) * .7, y = 4.8 + i % 3 * .5; p.push([loft([[Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7, .35], [Math.sin(a + .8) * .6, 1.7, Math.cos(a + .8) * .6, .4], [Math.sin(a + 1.6) * .5, 3.4, Math.cos(a + 1.6) * .5, .25], [Math.sin(a + 2) * r, y - .2, Math.cos(a + 2) * r, .06]], 20, 8), i > 8 ? 0x9a4a3a : 0x7a3040]); b.push([G.ball(.32 + (i % 3) * .13), 0xffffff, Math.sin(a + 2) * r, y, Math.cos(a + 2) * r]); } if (l > 1) for (let i = 0; i < 6; i++) { const a = i * 1.05; p.push([loft([[Math.sin(a) * 1.5, .1, Math.cos(a) * 1.5, .3], [Math.sin(a) * 2.6, .5, Math.cos(a) * 2.6, .22], [Math.sin(a) * 3.2, l > 2 ? 1.6 : .9, Math.cos(a) * 3.2, .04]], 12, 7), 0x5a2436]); b.push([G.ball(.2, 2), 0xffffff, Math.sin(a) * 3.2, l > 2 ? 1.75 : 1, Math.cos(a) * 3.2]); } return [fuse(p), fuse(b)]; })();
      add(g, q[0], M.flesh); add(g, q[1], M.coral).castShadow = false; if (l > 2) add(g, G.ball(1, 3), M.coral, 0, 3.6, 0).castShadow = false; g.scale.setScalar(h); return g;
    },
  };
})();
