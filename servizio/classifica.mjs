// Il servizio della classifica comune: un Worker di Cloudflare con un database D1. Riceve solo richieste POST con un testo JSON:
//   { azione: 'leggi', tipo, chiave? }   { azione: 'segna', tipo, chiave, nome, punti, esito, liv }   { azione: 'togli', chiave }
// Conserva soprannome, punti, esito, difficoltà e giorno. Non conserva indirizzi di rete né altro su chi gioca

const TIPI = { avventura: 40000, sfida: 3000000 };                                // punteggio più alto credibile
const ESITI = { avventura: /^(Prima esplorazione|Ondata \d{1,3}|Matriarca battuta|Arrivo su Nivalis|Guardiano battuto|Storia finita)$/, sfida: /^Ondata \d{1,3}$/ };
const LIVELLI = ['facile', 'normale', 'difficile'], MOSTRA = 30, TIENI = 1000, NOMI = 6, LUNGO = 14, PESO = 1000;
const BRUTTE = /cazz|merd|stronz|puttan|troi[ae]|vaffa|frocio|negr[oi]|coglion|bastard|fuck|shit|bitch|nigg|hitler|nazi|porco ?d|dio ?(cane|porco)/i;
export const pulito = s => typeof s == 'string' ? s.normalize('NFC').replace(/[^\p{L}\p{N} .'’_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, LUNGO).trim() : '';
const chiaveBuona = k => typeof k == 'string' && /^[0-9a-f-]{32,40}$/.test(k), impronta = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
const TESTATE = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' };
const dai = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: TESTATE }), no = (perche, status = 400) => dai({ errore: perche }, status);

async function elenco(db, tipo, chi) {
  const { results } = await db.prepare('SELECT chi, nome, punti, esito, liv FROM punteggi WHERE tipo = ? ORDER BY punti DESC, quando LIMIT ?').bind(tipo, MOSTRA).all(); let mio = null;
  if (chi) { const m = await db.prepare('SELECT nome, punti, quando FROM punteggi WHERE tipo = ? AND chi = ? ORDER BY punti DESC LIMIT 1').bind(tipo, chi).first(); if (m) mio = { nome: m.nome, punti: m.punti, posto: 1 + (await db.prepare('SELECT COUNT(*) AS n FROM punteggi WHERE tipo = ?1 AND (punti > ?2 OR punti = ?2 AND quando < ?3)').bind(tipo, m.punti, m.quando).first()).n }; }
  return dai({ righe: results.map(({ chi: c, ...r }) => ({ ...r, mia: !!chi && c == chi })), mio });
}
async function segna(db, q, chi) {
  const nome = pulito(q.nome); if (!nome) return no('nome'); if (BRUTTE.test(nome.replace(/[ ._'’-]/g, ''))) return no('parola'); if (!Number.isInteger(q.punti) || q.punti < 1 || q.punti > TIPI[q.tipo] || !LIVELLI.includes(q.liv) || !ESITI[q.tipo].test(q.esito)) return no('punteggio');
  const altri = await db.prepare('SELECT COUNT(*) AS n FROM punteggi WHERE tipo = ? AND chi = ? AND nome != ?').bind(q.tipo, chi, nome).first(); if (altri.n >= NOMI) return no('troppi nomi');
  await db.batch([
    db.prepare('INSERT INTO punteggi (tipo, chi, nome, punti, esito, liv, quando) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (tipo, chi, nome) DO UPDATE SET punti = excluded.punti, esito = excluded.esito, liv = excluded.liv, quando = excluded.quando WHERE excluded.punti > punteggi.punti').bind(q.tipo, chi, nome, q.punti, q.esito, q.liv, Date.now()),
    db.prepare('DELETE FROM punteggi WHERE tipo = ?1 AND punti < (SELECT punti FROM punteggi WHERE tipo = ?1 ORDER BY punti DESC LIMIT 1 OFFSET ?2)').bind(q.tipo, TIENI - 1),
  ]); return elenco(db, q.tipo, chi);
}
export default {
  async fetch(richiesta, env) {
    if (richiesta.method == 'OPTIONS') return new Response(null, { status: 204, headers: { ...TESTATE, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } }); if (richiesta.method != 'POST') return no('metodo', 405);
    try {
      if (env.FRENO && !(await env.FRENO.limit({ key: richiesta.headers.get('cf-connecting-ip') || 'nessuno' })).success) return no('troppe richieste', 429);
      if (!(+richiesta.headers.get('content-length') <= PESO)) return no('peso', 413); const testo = await richiesta.text(); if (testo.length > PESO) return no('peso', 413); let q; try { q = JSON.parse(testo); } catch { return no('formato'); } if (!q || typeof q != 'object') return no('formato');
      if (q.chiave !== undefined && !chiaveBuona(q.chiave)) return no('chiave'); const chi = q.chiave ? await impronta(q.chiave) : '';
      if (q.azione == 'togli') { if (!chi) return no('chiave'); const r = await env.DB.prepare('DELETE FROM punteggi WHERE chi = ?').bind(chi).run(); return dai({ tolti: r.meta.changes }); }
      if (!Object.hasOwn(TIPI, q.tipo)) return no('tipo'); if (q.azione == 'leggi') return await elenco(env.DB, q.tipo, chi); if (q.azione == 'segna') return chi ? await segna(env.DB, q, chi) : no('chiave'); return no('azione');
    } catch (e) { console.error(JSON.stringify({ guasto: String(e?.message || e) })); return no('guasto', 500); }
  }
};
