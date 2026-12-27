// Le stanze per giocare in due fatte girare qui: il codice vero di servizio/stanza.mjs con finte prese di rete. Serve alle prove della stanza e a quelle del gioco

/* un capo di un collegamento: quello che si manda arriva all'altro capo */
class Presa {
  constructor() { this.readyState = 1; this.arrivati = []; this.suMessaggio = null; this.suChiusura = null; }
  accept() { }
  serializeAttachment(a) { this.nota = JSON.parse(JSON.stringify(a)); }
  deserializeAttachment() { return this.nota ?? null; }
  send(m) { if (this.readyState != 1) throw new Error('chiusa'); const a = this.altra; a.arrivati.push(m); a.suMessaggio?.(m); }
  close(codice = 1000, motivo = '') { if (this.readyState != 1) return; this.readyState = 3; const a = this.altra; if (a.readyState == 1) { a.readyState = 3; a.chiusa = [codice, motivo]; a.suChiusura?.(codice, motivo); } }
}
class Coppia { constructor() { this[0] = new Presa(); this[1] = new Presa(); this[0].altra = this[1]; this[1].altra = this[0]; } }
/* Node non ammette una risposta 101: qui basta portare con sé la presa */
class Risposta extends Response { constructor(corpo, o = {}) { const { webSocket, ...r } = o; super(corpo, webSocket ? { ...r, status: 200 } : r); if (webSocket) this.webSocket = webSocket; } }

/* l'elenco delle stanze, come env.STANZE */
function stanzeFinte(Stanza) {
  const tutte = new Map(); globalThis.WebSocketPair = Coppia; globalThis.Response = Risposta;
  const nuova = () => {
    const prese = [], dati = new Map(), s = { sveglia: null, dati }; const ctx = {
      acceptWebSocket(w, ruoli) { prese.push([w, ruoli]); w.suMessaggio = m => { s.stanza.webSocketMessage(w, m); }; w.suChiusura = (c, p) => s.stanza.webSocketClose(w, c, p); },
      getWebSockets: r => prese.filter(([, l]) => !r || l.includes(r)).map(([w]) => w),
      storage: { get: async k => dati.get(k), put: async (k, v) => { dati.set(k, structuredClone(v)); }, deleteAll: async () => { dati.clear(); s.sveglia = null; }, setAlarm: async t => { s.sveglia = t; } },
    }; s.stanza = new Stanza(ctx); return s;
  };
  return { tutte, idFromName: n => n, get: n => { if (!tutte.has(n)) tutte.set(n, nuova()); return tutte.get(n).stanza; } };
}
module.exports = { stanzeFinte };
