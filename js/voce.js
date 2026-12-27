// La voce di Varga: i suoi messaggi scorrono come sottotitoli in uno spazio loro, una frase per volta, e nessun altro messaggio li cancella

/* secondi per lettera e secondi in più per ogni frase: circa 14 lettere al secondo, si legge con calma mentre si gioca */
const LETTURA = { lettera: .07, base: 1.1, coda: .5 };
/* chi: chi parla   frasi: quelle ancora da dire   t: secondi che restano a quella sullo schermo */
const VOCE = { chi: '', frasi: [], t: 0 };
const inFrasi = s => s.match(/[^.!?]+[.!?]+/g)?.map(f => f.trim()) || [s];
/* le frasi molto corte vanno insieme alla successiva: «Qui Varga.» da sola sarebbe un lampo */
function parla(chi, testo) {
  const l = []; for (const f of inFrasi(testo)) if (l.length && l.at(-1).length + f.length < 62) l[l.length - 1] += ' ' + f; else l.push(f);
  if (VOCE.t > 0) VOCE.frasi.push(...l.map(f => [chi, f])); else { VOCE.frasi = l.map(f => [chi, f]); prossima(); }
}
function prossima() {
  const f = VOCE.frasi.shift(); if (!f) { VOCE.t = 0; $('voce').hidden = true; return; }
  VOCE.chi = f[0]; VOCE.t = LETTURA.base + f[1].length * LETTURA.lettera; $('chiParla').textContent = f[0]; $('frase').textContent = f[1]; noise(.12, .05, 2600, 1800, 4);
}
/* nella colonia e durante le cadute la voce aspetta: riprende dalla frase che si stava leggendo */
function stepVoce(dt) {
  if (VOCE.t <= 0) return; const si = view == 'cave' && !trans && !(H.down > 0); $('voce').hidden = !si; if (si && (VOCE.t -= dt) <= 0) prossima();
}
const zittisci = () => { VOCE.frasi = []; VOCE.t = 0; $('voce').hidden = true; };
