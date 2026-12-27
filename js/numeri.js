// Il contatore anonimo: quanti giocano ogni giorno, quante partite nuove, quante sfide. Parte solo la parola che dice cosa contare: niente nome, punti o codici

const CONTATO = 'xenogenesi-contato', NUMERI = { giorno: '', inViaggio: false };
try { NUMERI.giorno = localStorage.getItem(CONTATO) || ''; } catch { }
/* le prove automatiche non contano */
const contaUna = cosa => window.__manual ? Promise.resolve({ errore: 'prova' }) : chiediServizio({ azione: 'conta', cosa });
/* una volta al giorno per dispositivo: il giorno già contato resta qui e non viene mandato. Senza rete si riprova al salvataggio dopo */
function contaGiorno() {
  const g = new Date().toDateString(); if (window.__manual || NUMERI.giorno == g || NUMERI.inViaggio || stats.t < 20) return; NUMERI.inViaggio = true;
  contaUna('giocatori').then(r => { if (r.errore) return; NUMERI.giorno = g; try { localStorage.setItem(CONTATO, g); } catch { } }).finally(() => { setTimeout(() => { NUMERI.inViaggio = false; }, 60000); });
}
