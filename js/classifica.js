// Il nome di chi gioca, il punteggio della partita e la classifica dei migliori. Per la classifica di tutti vedi js/comune.js

/* quanto vale ogni cosa. Ragni e ondate hanno un massimo: chi resta a lungo a combattere non supera chi finisce la storia */
const VALE = { ragno: 10, ragni: 400, ondata: 100, ondate: 20, tesoro: 200, messaggio: 50, missione: 50, matriarca: 1500, guardiano: 2000, finale: 1500, svelto: 2400, caduta: 150 };   // svelto: secondi entro cui finire la storia per avere un premio, un punto per ogni secondo risparmiato
const PER_LIVELLO = { facile: .7, normale: 1, difficile: 1.5 }, ALBO = 'xenogenesi-classifica', POSTI = 10, LUNGO = 14;
const GARA = { id: '', liv: 'difficile' };                                       // la partita in corso: liv è la difficoltà più bassa usata, così cambiarla alla fine non serve
const albo = { nome: '', righe: [], sfida: [] };                                            // righe: { id, nome, punti, esito, liv, quando }
const pulito = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, LUNGO);
try {
  const s = JSON.parse(localStorage.getItem(ALBO)) || {}; albo.nome = pulito(s.nome);
  for (const k of ['righe', 'sfida']) if (Array.isArray(s[k])) albo[k] = s[k].filter(r => r && typeof r.id == 'string' && Number.isFinite(r.punti) && Object.hasOwn(PER_LIVELLO, r.liv)).map(r => ({ ...r, nome: pulito(r.nome), esito: String(r.esito || '') })).sort((a, b) => b.punti - a.punti).slice(0, POSTI);
} catch { }
const resetGara = g => { const buona = g && typeof g.id == 'string' && Object.hasOwn(PER_LIVELLO, g.liv); GARA.id = buona ? g.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 7); GARA.liv = buona ? g.liv : imp.livello; };
const piuFacile = () => { if (PER_LIVELLO[imp.livello] < PER_LIVELLO[GARA.liv]) GARA.liv = imp.livello; };

function punteggio() {
  const v = VALE, tesori = [H.rampino, H.tuta || H.strappata, H.celle > 0, H.spore, H.stivali].filter(Boolean).length; let n = Math.min(stats.kills, v.ragni) * v.ragno + Math.min(stats.waves, v.ondate) * v.ondata + tesori * v.tesoro + AV.note.size * v.messaggio + MI.fatte.size * v.missione;
  if (Q.won) n += v.matriarca; if (PN.vinto) n += v.guardiano; if (PN.finita) n += v.finale + Math.max(0, v.svelto - Math.floor(stats.t)); return Math.max(0, Math.round((n - stats.falls * v.caduta) * PER_LIVELLO[GARA.liv]));
}
const esitoOra = () => PN.finita ? 'Storia finita' : PN.vinto ? 'Guardiano battuto' : mondo > 1 ? 'Arrivo su Nivalis' : Q.won ? 'Matriarca battuta' : C.n ? `Ondata ${C.n}` : 'Prima esplorazione';
/* a ogni salvataggio: la riga di questa partita tiene il punteggio più alto raggiunto. Restituisce il posto, da 1, oppure 0 */
function registra() {
  if (SF.on) return 0; piuFacile(); const punti = punteggio(); let r = albo.righe.find(q => q.id == GARA.id); if (!r && punti < 100) return 0;
  if (!r) albo.righe.push(r = { id: GARA.id, punti: -1 }); if (punti > r.punti) Object.assign(r, { punti, esito: esitoOra(), liv: GARA.liv, quando: Date.now() }); r.nome = albo.nome;
  albo.righe.sort((a, b) => b.punti - a.punti); albo.righe.length = Math.min(albo.righe.length, POSTI); conserva(ALBO, albo); return albo.righe.indexOf(r) + 1;
}
const migliaia = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), chiE = r => r.nome || 'Senza nome';

/* ---------- il nome ---------- */
function chiamati(s) { albo.nome = pulito(s); for (const r of [albo.righe.find(q => q.id == GARA.id), albo.sfida.find(q => q.id == SF.esito?.id)]) if (r) r.nome = albo.nome; conserva(ALBO, albo); for (const e of document.querySelectorAll('.nome')) if (e != document.activeElement) e.value = albo.nome; }
for (const e of document.querySelectorAll('.nome')) { e.value = albo.nome; e.maxLength = LUNGO; e.oninput = () => { chiamati(e.value); if (fermo == 'classifica') scriviAlbo(); }; e.onblur = () => { e.value = albo.nome; scrollTo(0, 0); }; }
/* mentre si scrive il nome le lettere non comandano il gioco. Prima di tutti gli altri ascoltatori */
for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if (!e.target.classList?.contains('nome')) return; e.stopImmediatePropagation(); if (t == 'keydown' && ['Enter', 'NumpadEnter', 'Escape'].includes(e.code || e.key)) { e.preventDefault(); e.target.blur(); } }, true);

/* ---------- la schermata ---------- */
let daDove = null, quale = 'righe';
function scriviAlbo() {
  const mia = quale == 'righe' ? GARA.id : SF.esito?.id, e = quale == 'sfida' && SF.esito; for (const b of $('qualeAlbo').children) b.setAttribute('aria-pressed', b.dataset.v == quale); $('qualeAlbo').hidden = !albo.sfida.length && !Q.won; $('finitaSf').hidden = !e;
  if (e) $('comeSf').textContent = `Hai resistito fino all’ondata ${e.n}: ${migliaia(e.punti)} punti${e.posto ? `, ${e.posto}° posto` : ''}.`; $('vuota').textContent = quale == 'sfida' ? 'Ancora nessuna sfida. La trovi nel menu di pausa, dopo aver battuto la Matriarca.' : 'Ancora nessun punteggio: abbatti i primi ragni e la tua partita comparirà qui.';
  const lista = CO.tutti ? CO.liste[quale]?.righe || [] : albo[quale], sua = r => CO.tutti ? r.mia : r.id == mia;
  $('posti').replaceChildren(...lista.map(r => { const l = document.createElement('li'), n = document.createElement('b'), d = document.createElement('small'), p = document.createElement('strong'), s = document.createElement('span'); n.textContent = chiE(r); d.textContent = `${r.esito}, ${r.liv}${sua(r) ? CO.tutti ? ' (tu)' : quale == 'sfida' ? ' (adesso)' : ' (questa partita)' : ''}`; p.textContent = migliaia(r.punti); s.append(n, d); l.append(s, p); l.classList.toggle('mia', sua(r)); return l; }));
  $('vuota').hidden = lista.length > 0 || CO.tutti && CO.stato != ''; if (CO.tutti) $('vuota').textContent = 'Ancora nessuno. Il primo posto è libero.'; mostraComune();
}
function apriClassifica(poi, k = 'righe') {
  if (fermo || pagina >= 0) return; fermo = 'classifica'; daDove = poi; quale = k; $('mandaSf').textContent = 'Manda agli amici'; for (const k in keys) keys[k] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock();
  registra(); if (CO.tutti) leggiComune(); else mandaPunteggi(); scriviAlbo(); $('classifica').hidden = false; $('classifica').scrollTop = 0; document.activeElement?.blur();
}
function chiudiClassifica() { if (fermo != 'classifica') return; document.activeElement?.blur(); fermo = ''; $('classifica').hidden = true; if (quale == 'sfida') SF.esito = null; const f = daDove; daDove = null; f?.(); }
$('qualeAlbo').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { quale = v; if (CO.tutti) leggiComune(); scriviAlbo(); } }; $('chiudiClass').onclick = chiudiClassifica; $('apriClass').onclick = () => { continua(); apriClassifica(pausa); }; $('classVinta').onclick = () => apriClassifica();
addEventListener('keydown', e => { if (fermo != 'classifica' || e.ctrlKey || e.metaKey || e.code == 'Tab') return; e.stopImmediatePropagation(); if (e.code == 'Escape' && !e.repeat) { e.preventDefault(); chiudiClassifica(); } }, true);
