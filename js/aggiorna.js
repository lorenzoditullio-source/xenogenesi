// Aggiornamenti: il gioco cerca da solo la versione nuova e ci passa appena può, senza far perdere la partita né interrompere uno scontro

const VERSIONE = '0.30.0', CERCA = { ogni: 600, minimo: 60, conto: 5 };   // secondi fra una ricerca e l'altra, quanto poco può passarne, avviso prima di ricaricare
/* pronta: la versione nuova è già scaricata sul dispositivo   conto: secondi di calma da quando lo si è detto   ultimo: ora dell'ultima ricerca */
const AG = { pronta: false, conto: 0, ultimo: performance.now(), via: false };

/* l'iPhone riapre il gioco da dove era, senza ricaricarlo: per questo si cerca anche al ritorno e ogni tanto mentre si gioca */
function cercaNuova() {
  if (!navigator.serviceWorker?.controller || AG.pronta || document.hidden || AG.ultimo && performance.now() - AG.ultimo < CERCA.minimo * 1000) return; AG.ultimo = performance.now(); navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { });
}
document.addEventListener('visibilitychange', cercaNuova); addEventListener('online', cercaNuova); setInterval(cercaNuova, CERCA.ogni * 1000);

function aggiorna() { if (AG.via) return; AG.via = true; salva(); try { sessionStorage.aggiornato = 1; } catch { } location.reload(); }
/* la chiama installa.js quando la versione nuova è pronta, poi il ciclo principale a ogni passo */
function stepAggiorna(dt) {
  AG.pronta = true; if (AG.via || SF.on || FILO.stato || trans || document.activeElement?.tagName == 'INPUT') return;
  if (pagina == 0 || fermo == 'ripresa' || fermo == 'pausa') return aggiorna();
  if (fermo || pagina > 0 || C.over || !$('win').hidden || !$('epoch').hidden || H.down > 0 || VOCE.t > 0 || pericolo() > 0) { AG.conto = 0; return; }
  if (!AG.conto) say('Versione nuova del gioco: si aggiorna fra pochi secondi. La partita è salvata.', CERCA.conto + 1); if ((AG.conto += dt) >= CERCA.conto) aggiorna();
}
$('versione').textContent = `Versione ${VERSIONE}`;
addEventListener('load', () => { try { if (sessionStorage.aggiornato) { sessionStorage.removeItem('aggiornato'); if (fermo == 'ripresa') $('dove').textContent = `Gioco aggiornato alla versione ${VERSIONE}. ${$('dove').textContent}`; } } catch { } });
