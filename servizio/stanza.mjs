// Una stanza per giocare in due: un oggetto durevole di Cloudflare per ogni codice. Tiene due posti e passa i messaggi da un telefono all'altro, senza leggerli e senza conservarli
//   GET /stanza/ABCD?ruolo=capo|ospite&chiave=…&v=0.30.0   con un WebSocket. Le parole della stanza sono { s: 'dentro' | 'entrato' | 'uscito' }; tutto il resto arriva dall'altro telefono

export const CODICE = /^[A-Z]{4}$/, CHIAVE = /^[0-9a-f]{32}$/, VERSIONE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
/* perché la porta si chiude: il gioco riconosce il numero */
export const CHIUSA = { nessuna: 4004, versione: 4005, piena: 4006, occupata: 4007, troppi: 4008, sostituita: 4010 };
/* lungo: caratteri di un messaggio   svelto: messaggi al secondo da un telefono   vuota: millesimi dopo cui una stanza vuota sparisce */
export const LIMITI = { lungo: 90000, svelto: 60, vuota: 600000 };

export class Stanza {
  constructor(ctx) { this.ctx = ctx; this.ritmo = new Map(); }
  /* chi è collegato adesso con quel ruolo */
  posto(ruolo) { return this.ctx.getWebSockets(ruolo).filter(w => w.readyState === 1); }
  altro(ws) { return this.posto(ws.deserializeAttachment()?.ruolo == 'capo' ? 'ospite' : 'capo'); }

  async fetch(richiesta) {
    const q = new URL(richiesta.url).searchParams, ruolo = q.get('ruolo'), chiave = q.get('chiave'), v = q.get('v'), [lui, qui] = Object.values(new WebSocketPair()), risposta = () => new Response(null, { status: 101, webSocket: lui });
    /* un rifiuto si dice aprendo e chiudendo: il browser non mostra altro alla pagina */
    const no = k => { qui.accept(); qui.close(CHIUSA[k], k); return risposta(); };
    const capo = await this.ctx.storage.get('capo'), presi = this.posto(ruolo);
    if (ruolo == 'capo') { if (capo && capo.chiave != chiave) return no('occupata'); await this.ctx.storage.put('capo', { chiave, v }); }
    else { if (!capo) return no('nessuna'); if (capo.v != v) return no('versione'); if (presi.some(w => w.deserializeAttachment()?.chiave != chiave)) return no('piena'); }
    for (const w of presi) { w.serializeAttachment({ ruolo, chiave, via: true }); w.close(CHIUSA.sostituita, 'sostituita'); }
    this.ctx.acceptWebSocket(qui, [ruolo]); qui.serializeAttachment({ ruolo, chiave }); await this.ctx.storage.setAlarm(Date.now() + LIMITI.vuota);
    const altri = this.altro(qui); qui.send(JSON.stringify({ s: 'dentro', altro: altri.length > 0 })); for (const w of altri) w.send(JSON.stringify({ s: 'entrato' })); return risposta();
  }
  webSocketMessage(ws, m) {
    if (typeof m != 'string' || m.length > LIMITI.lungo) return ws.close(1009, 'lungo');
    const ora = Math.floor(Date.now() / 1000), r = this.ritmo.get(ws); if (r?.ora == ora) { if (++r.n > LIMITI.svelto) return ws.close(CHIUSA.troppi, 'troppi'); } else this.ritmo.set(ws, { ora, n: 1 });
    for (const w of this.altro(ws)) w.send(m);
  }
  async webSocketClose(ws) {
    this.ritmo.delete(ws); const a = ws.deserializeAttachment(); if (!a || a.via) return; ws.serializeAttachment({ ...a, via: true });
    for (const w of this.altro(ws)) w.send(JSON.stringify({ s: 'uscito' }));
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
  /* ogni dieci minuti: se non c'è più nessuno la stanza sparisce e il codice torna libero */
  async alarm() { if (this.posto('capo').length || this.posto('ospite').length) return this.ctx.storage.setAlarm(Date.now() + LIMITI.vuota); await this.ctx.storage.deleteAll(); }
}

/* la porta: controlla ciò che arriva e lo passa alla stanza di quel codice */
export async function apriPorta(richiesta, env) {
  const u = new URL(richiesta.url), codice = u.pathname.split('/')[2] || '', q = u.searchParams; if (richiesta.headers.get('upgrade')?.toLowerCase() != 'websocket') return new Response('Serve un WebSocket', { status: 426 });
  if (!CODICE.test(codice) || !['capo', 'ospite'].includes(q.get('ruolo')) || !CHIAVE.test(q.get('chiave') || '') || !VERSIONE.test(q.get('v') || '')) return new Response('Richiesta non valida', { status: 400 });
  return env.STANZE.get(env.STANZE.idFromName(codice)).fetch(richiesta);
}
