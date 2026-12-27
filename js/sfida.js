// La sfida a ondate: battuta la Matriarca, la sua sala diventa un'arena. Si resiste finché si può, e il risultato va in una classifica sua

/* prima: ragni della prima ondata   piu: quanti in più a ogni ondata   insieme: quanti vivi allo stesso tempo   ogni: secondi fra un arrivo e l'altro   respiro: secondi fra un'ondata e l'altra
   vita, colpo: quanto crescono la resistenza e il danno a ogni ondata   catena: secondi per tenere viva la serie   schivata: punti per un colpo evitato   cura: celle ritrovate alla fine di un'ondata */
const PROVA = { prima: 5, piu: 2, insieme: 14, ogni: .5, respiro: 3, vita: .1, colpo: .11, catena: 4, massima: 5, schivata: 15, cura: 1, raggio: 10.5 };
const VALORE = { piccolo: 5, straziatore: 20, corrosivo: 20, covatrice: 40, colosso: 120 };
/* on: in corso   n: ondata   coda: specie che devono ancora arrivare   attesa: secondi prima del prossimo arrivo o della prossima ondata   punti   serie: abbattuti di fila   resta: secondi della serie   evitati: schivate già contate   foto: la partita da ritrovare alla fine */
const SF = { on: false, n: 0, coda: [], attesa: 0, pausa: false, punti: 0, serie: 0, resta: 0, evitati: 0, foto: null, ri: null, angolo: 0, esito: null };
const perSerie = () => Math.min(PROVA.massima, 1 + Math.floor(SF.serie / 4)), duro = () => SF.on ? 1 + PROVA.colpo * (SF.n - 1) : 1, sfidabile = () => Q.won && !SF.on && !FILO.stato;

/* chi arriva all'ondata n: ogni tre una Covatrice, ogni quattro i Colossi */
function schieraOnda(n) {
  const l = []; for (let i = 0; i < Math.round(PROVA.prima + PROVA.piu * (n - 1)); i++) l.push(i % 3 == 2 && n > 1 ? 'corrosivo' : 'straziatore'); if (n % 3 == 0) for (let i = 0; i < n / 3; i++) l.splice(2 + i * 3, 0, 'covatrice'); if (n % 4 == 0) for (let i = 0; i < n / 4; i++) l.splice(1 + i * 4, 0, 'colosso'); return l;
}
function apriSfida() {
  if (!sfidabile() || trans > 0) return; contaUna('sfide'); if (fermo) continua(); salva(); SF.foto = copia(fotografa()); SF.ri = { ...RI }; $('win').hidden = true; cambiaMondo(1); bugs.forEach(releaseSpider); bugs.length = 0; for (const q of cave.pools) { q.m.visible = false; q.now = 0; }
  Object.assign(SF, { on: true, n: 0, coda: [], attesa: 2.5, pausa: true, punti: 0, serie: 0, resta: 0, angolo: 0, esito: null }); SC.buone = Math.max(SC.buone, 3); SF.evitati = SC.buone; zittisci(); setView('cave'); posa(0, HALL - 5); H.yaw = 0; H.pitch = -.05; Object.assign(H, { hp: massimo(), hurt: 0, down: 0, q: null, tiro: false }); H.open = gate = 1; membrane.visible = false; tanks(); veil = 1; document.body.classList.add('gara');
  say('La sala della Matriarca è tua. Resisti finché puoi: chi abbatte più ragni di fila fa più punti.', 4); hud();
}
/* dal soffitto, tutto intorno, mai addosso */
function cala(k) {
  SF.angolo += 2.4; let x, z; for (let i = 0; i < 9; i++) { const a = SF.angolo + i * .7; x = Math.sin(a) * PROVA.raggio * .82; z = HALL + Math.cos(a) * PROVA.raggio * .8; if (Math.hypot(x - H.p.x, z - H.p.z) > 6) break; }
  const b = hatch(k, x, 0, z, Math.atan2(x - H.p.x, z - H.p.z), 'terra'); b.hp *= 1 + PROVA.vita * (SF.n - 1); b.scorta = true; hang(b); drop(b); b.t = 0; puffAt(cave, x, b.y, z, { c: cave.dustC, size: 1.8, grow: 2, life: .9, o: .5, vy: -1 });
}
function stepSfida(dt) {
  if (!SF.on || H.down > 0) return; H.p.z = clamp(H.p.z, -98, DOOR - 3); if ((SF.resta -= dt) < 0) SF.serie = 0; if (SC.buone > SF.evitati) { SF.punti += (SC.buone - SF.evitati) * PROVA.schivata * perSerie(); SF.evitati = SC.buone; SF.resta = Math.max(SF.resta, 2); }
  if ((SF.attesa -= dt) > 0) return;
  if (SF.pausa) { SF.pausa = false; SF.n++; SF.coda = schieraOnda(SF.n); SF.attesa = .3; shriek(.7, SF.n % 4 ? 1 : .5); say(SF.n % 4 ? `Ondata ${SF.n}` : `Ondata ${SF.n}: arrivano i Colossi`, 2.2); return; }
  if (SF.coda.length) { if (bugs.length < PROVA.insieme) { cala(SF.coda.shift()); SF.attesa = PROVA.ogni; } return; }
  if (!bugs.length) { SF.pausa = true; SF.attesa = PROVA.respiro; SF.punti += SF.n * 50; heal(PROVA.cura); trillo(); say(`Ondata ${SF.n} respinta. Prendi fiato.`, 2.6); }
}
/* un ragno abbattuto durante la sfida */
function vantaggio(b) { if (!SF.on) return; SF.serie++; SF.resta = PROVA.catena; SF.punti += Math.round((VALORE[b.kind] || 20) * perSerie() * (1 + .1 * (SF.n - 1)) * PER_LIVELLO[imp.livello]); }

/* ---------- la fine ---------- */
function chiudiSfida() {
  const { n, punti, foto: f, ri } = SF, id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); SF.on = false; document.body.classList.remove('gara'); $('msg').hidden = true; sayT = 0; ripristina(f); Object.assign(RI, ri); SF.foto = null; salva(); veil = 1;
  let posto = 0; if (punti > 0) { const r = { id, nome: albo.nome, punti, esito: `Ondata ${n}`, liv: imp.livello, quando: Date.now() }; albo.sfida.push(r); albo.sfida.sort((a, b) => b.punti - a.punti); albo.sfida.length = Math.min(albo.sfida.length, POSTI); posto = albo.sfida.indexOf(r) + 1; conserva(ALBO, albo); }
  SF.esito = { id, n, punti, posto }; apriClassifica(null, 'sfida');
}
const frasePrimato = e => `Ho resistito fino all’ondata ${e.n} nella sfida di Xenogenesi: ${migliaia(e.punti)} punti. Riesci a battermi?`, SITO = 'https://lorenzoditullio-source.github.io/xenogenesi/';
/* apre il foglio di condivisione del telefono; dove non c'è copia il testo. Parte solo se si preme il pulsante */
async function condividi() {
  const text = frasePrimato(SF.esito), b = $('mandaSf'); try { if (navigator.share) await navigator.share({ title: 'Xenogenesi', text, url: SITO }); else { await navigator.clipboard.writeText(`${text} ${SITO}`); b.textContent = 'Copiato: incollalo in un messaggio'; } } catch (e) { if (e?.name != 'AbortError') b.textContent = 'Qui non si può condividere'; }
}
$('mandaSf').onclick = condividi; $('riprovaSf').onclick = () => { chiudiClassifica(); apriSfida(); }; $('apriSf').onclick = () => { if (SF.on) { continua(); chiudiSfida(); } else apriSfida(); };
