// Le foto degli oggetti: un foglio solo, foto/oggetti.webp, con una casella per ogni nome di questo elenco. Dopo una modifica ai modelli o all'elenco: npm run foto

const COLONNE = 8, FOTO = [
  ...['hub', 'barracks', 'extractor', 'turret', 'infermeria', 'mortaio', 'gelo', 'radar', 'militare', 'scientifica', 'simbiosi'].flatMap(k => [1, 2, 3].map(l => k + l)),
  'fante', 'medico', 'camminatore', 'raggio', 'ventaglio', 'lancia', 'granate', 'fucile', 'fiamme', 'precisione', 'razzi',
  'potenza', 'cadenza', 'armatura', 'mira', 'corazza', 'torrette', 'orbita', 'rinforzi', 'scudo', 'squadra', 'reliquia', 'straziatore', 'corrosivo', 'covatrice', 'piccolo', 'colosso', 'titano',
  'rimbalzo', 'sovraccarico', 'spinta', 'canna', 'catena', 'arpione', 'fuoco', 'gelata', 'raffica', 'cecchino', 'incendiario', 'grappolo', 'profondo', 'scariche', 'ambra',
  'bussola', 'reattore', 'lente', 'fiore', 'tavola', 'placca', 'feromone',
];
document.documentElement.style.setProperty('--righe', Math.ceil(FOTO.length / COLONNE));
/* la foto di un oggetto: riempie in larghezza il posto che trova. Chi legge lo schermo sente già il nome accanto */
const foto = k => { const i = FOTO.indexOf(k); return `<i class="foto" aria-hidden="true" style="--c:${i % COLONNE};--r:${Math.floor(i / COLONNE)}"></i>`; };
const ico = k => `<svg class="ico" aria-hidden="true"><use href="#i-${k}"/></svg>`;   // i disegni dei comandi stanno in index.html
