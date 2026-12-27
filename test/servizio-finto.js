// Il servizio della classifica comune fatto girare qui, su un database SQL in memoria: serve alle prove del servizio e a quelle del gioco

const fs = require('node:fs'), path = require('node:path'), { DatabaseSync } = require('node:sqlite');
/* la parte di D1 che il servizio usa */
function finto() {
  const s = new DatabaseSync(':memory:'); s.exec(fs.readFileSync(path.join(__dirname, '../servizio/schema.sql'), 'utf8'));
  const prepare = sql => { const p = s.prepare(sql), f = a => ({ bind: (...b) => f(b), all: async () => ({ results: p.all(...a).map(r => ({ ...r })) }), first: async () => p.get(...a) || null, run: async () => ({ meta: { changes: Number(p.run(...a).changes) } }) }); return f([]); }; return { s, prepare, batch: async l => { for (const p of l) await p.run(); } };
}

module.exports = { finto };
