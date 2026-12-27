// Il filo fra due telefoni: apre una stanza con un codice di quattro lettere, manda e riceve, e si riallaccia da solo se la rete cade. Il servizio sta in servizio/stanza.mjs

const PORTE = SERVIZIO.replace(/^http/, 'ws') + 'stanza/', LETTERE = 'BCDFGHKLMNPRSTVXZ';   // senza vocali: niente parole per caso e nessuna lettera che si confonde
const RIFIUTI = { 4004: 'Non trovo nessuna stanza con questo codice. Controlla le lettere con il tuo amico.', 4005: 'Avete due versioni diverse del gioco. Chiudetelo e riapritelo tutti e due, poi riprovate.', 4006: 'In questa stanza siete già in due.', 4007: 'occupata', 4010: 'Questa partita in due è aperta in un’altra finestra.' };
/* stato: vuoto, cerco (prima volta), aperto, caduto (si sta riallacciando)   voluto: chiuso da noi   su: chi ascolta: messaggio(m), stato(perché) */
const FILO = { ws: null, codice: '', ruolo: '', chiave: '', stato: '', prove: 0, sveglia: 0, su: null };
const PROVE_FILO = 40, ATTESE = [300, 1000, 2000, 4000];                         // dopo due minuti e mezzo smette

const codiceNuovo = () => [...crypto.getRandomValues(new Uint8Array(4))].map(b => LETTERE[b % LETTERE.length]).join('');
function allaccia(codice, ruolo, su) { taglia(); Object.assign(FILO, { codice, ruolo, su, chiave: nuovaChiave(), stato: 'cerco', prove: 0 }); tiraFilo(); }
function tiraFilo() {
  const f = FILO; let ws; try { ws = new WebSocket(`${PORTE}${f.codice}?ruolo=${f.ruolo}&chiave=${f.chiave}&v=${VERSIONE}`); } catch { return perso(0); } f.ws = ws;
  ws.onmessage = e => { if (f.ws != ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (!m || typeof m != 'object') return; if (m.s == 'dentro') { f.stato = 'aperto'; f.prove = 0; } f.su.messaggio(m); };
  ws.onclose = e => { if (f.ws == ws) perso(e.code); };
}
function perso(codice) {
  const f = FILO; f.ws = null; if (codice == 4007 && f.stato == 'cerco') { f.codice = codiceNuovo(); return tiraFilo(); }   // il codice era di qualcun altro: se ne prende un altro
  if (RIFIUTI[codice] || ++f.prove > (f.stato == 'cerco' ? 3 : PROVE_FILO)) { const su = f.su, p = RIFIUTI[codice] || 'Non riesco a collegarmi. Controlla la rete e riprova.'; taglia(); return su.stato(p); }
  if (f.stato == 'aperto') { f.stato = 'caduto'; f.su.stato(''); } f.sveglia = setTimeout(tiraFilo, ATTESE[Math.min(f.prove, ATTESE.length) - 1]);
}
function taglia() { const f = FILO, ws = f.ws; clearTimeout(f.sveglia); Object.assign(f, { ws: null, stato: '', su: null }); try { ws?.close(1000); } catch { } }
/* vero se è partito. Con la rete lenta non si accumulano messaggi vecchi: chi manda le posizioni salta un giro */
function spedisci(m) { const w = FILO.ws; if (FILO.stato != 'aperto' || w?.readyState != 1) return false; w.send(JSON.stringify(m)); return true; }
const ingorgo = () => (FILO.ws?.bufferedAmount || 0) > 30000;

/* ---------- chi comanda che cosa ----------
   La colonia la fa andare avanti sempre chi ha aperto la stanza (il capo). Le caverne, chi ci è sceso per primo (la guida): se va via, passa all'altro.
   giro: a ogni passaggio cresce, e vale il più alto   finto: in questo momento H è l'altra esploratrice, vedi scambia   ep: quante volte il mondo è stato mandato intero
   ev: cose successe, da mandare   dato: cristalli trovati dall'ospite, preso: quelli già contati dal capo   soccorso: secondi in cui chi è a terra ha qualcuno accanto */
const DU = { on: false, capo: false, guida: true, giro: 0, finto: false, chi: null, livello: 'normale', ep: 0, ev: [], dato: 0, preso: 0, soccorso: 0, giu: false, colto: true, nuova: false, invito: '' };
/* l'altra persona: qui: si fa sentire   sotto: è nelle caverne   eta: secondi dall'ultimo messaggio */
const AL = { qui: false, sotto: false, occupata: false, nome: '', eta: 0, p: new T.Vector3(), v: new T.Vector3(), da: new T.Vector3(), yaw: 0, pitch: 0, ground: true, down: 0, scatto: false, tiro: false, q: null, hp: 5, max: 5, mondo: 1, arma: 'raggio' };
const terraMia = () => !DU.on || DU.capo, grottaMia = () => !DU.on || DU.guida;
const insieme = () => DU.on && AL.qui && AL.sotto && AL.mondo == mondo, inPiedi = () => insieme() && !AL.down;   // nelle stesse caverne, e non a terra
const tuttiSotto = () => view == 'cave' && !(DU.on && AL.qui && !AL.sotto);                                      // nessuno guarda la colonia
/* in due il mondo non si ferma: chi ha un menu aperto non può essere colpito */
const occupato = () => DU.on && (!!fermo || pagina >= 0 || trans > 0 || !$('win').hidden || !$('epoch').hidden);
/* ciò che cambia la storia aspetta anche se la rete è caduta */
const TENACI = new Set(['mondo', 'finale', 'fine', 'punti']), grida = e => { if (DU.on && (AL.qui || TENACI.has(e.e))) DU.ev.push(e); };
/* per il tempo di un calcolo H diventa l'altra esploratrice: così i ragni usano le stesse regole con tutte e due. I colpi le arrivano per messaggio, vedi hurt */
const io = {}, FINTE = ['p', 'v', 'q', 'down', 'tiro', 'hurt'];
function scambia(si) {
  if (si == DU.finto) return; DU.finto = si; if (!si) { Object.assign(H, io); cave.ear = H.p; return; }
  for (const k of FINTE) io[k] = H[k]; cave.ear = io.p; Object.assign(H, { p: AL.p, v: AL.v, q: AL.q, down: AL.down, tiro: AL.tiro, hurt: 0 });
}
/* un colpo che prende una zona vale per tutte e due */
function perTutti(f) { f(); if (!insieme()) return; const era = DU.finto; scambia(!era); f(); scambia(era); }
/* vero se conviene inseguire l'altra: chi è in piedi, dallo stesso lato, più vicina. Non si cambia preda per pochi metri */
function altraPreda(b, stesso) {
  if (!inPiedi()) return false; if (H.down > 0) return true; const a = stesso(H.q, H.p.z), c = stesso(AL.q, AL.p.z); if (a != c) return c;
  const d = Math.hypot(H.p.x - b.x, H.p.z - b.z), e = Math.hypot(AL.p.x - b.x, AL.p.z - b.z); return b.altra = e < d * (b.altra ? 1.3 : .75);
}
/* i mostri tornano al loro posto, e guariscono, solo se a terra ci siete finite tutte e due */
function nessunaInPiedi() { const si = grottaMia() && (DU.giu || !inPiedi()); DU.giu = false; return si; }
/* cristalli guadagnati fuori dai conti della colonia */
function incassa(n) { C.ore += n; if (!terraMia()) DU.dato += n; }
/* punti per l'Arsenale trovati dalla colonia: valgono per tutti e due */
function premia(n) { guadagna(n, true); grida({ e: 'punti', n }); }
/* numeri corti per i messaggi: due cifre dopo la virgola bastano */
const tondo = n => Math.round(n * 100) / 100, tondo3 = v => [tondo(v.x), tondo(v.y), tondo(v.z)], numeri3 = l => Array.isArray(l) && l.length > 2 && l.every(Number.isFinite);
