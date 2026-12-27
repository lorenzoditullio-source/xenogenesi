// La classifica comune: i punteggi di tutti i telefoni, su un servizio in rete. Finché chi gioca non preme «Partecipa» da qui non parte nessun nome e nessun punteggio

const SERVIZIO = 'https://xenogenesi-classifica.lorenzoditullio.workers.dev/', COMUNE = 'xenogenesi-comune', NOMI_ALBO = { righe: 'avventura', sfida: 'sfida' };
/* si: partecipa   chiave: a caso, dice al servizio quali righe sono di questo telefono   mandati: il punteggio già arrivato per ogni tipo e nome   liste: ciò che ha risposto il servizio   stato: vuoto, attesa, guasto */
const CO = { si: false, chiave: '', mandati: {}, tutti: false, liste: {}, stato: '', parola: false, giro: 0, invio: null };
try { const s = JSON.parse(localStorage.getItem(COMUNE)) || {}; if (s.si === true && typeof s.chiave == 'string' && s.chiave) Object.assign(CO, { si: true, chiave: s.chiave, mandati: s.mandati && typeof s.mandati == 'object' ? s.mandati : {} }); } catch { }
const ricordaComune = () => conserva(COMUNE, { si: CO.si, chiave: CO.chiave, mandati: CO.mandati });
const nuovaChiave = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
async function chiediServizio(o) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(SERVIZIO, { method: 'POST', body: JSON.stringify(o), signal: c.signal }), d = await r.json(); return r.ok || d.errore ? d : { errore: 'guasto' }; } catch { return { errore: 'rete' }; } finally { clearTimeout(t); }
}

/* manda i punteggi migliori del nome di adesso che il servizio non ha ancora. Se la rete manca si riprova alla prossima occasione */
function mandaPunteggi() {
  if (!CO.si || !albo.nome) return Promise.resolve(); return CO.invio ||= (async () => {
    CO.parola = false; for (const k in NOMI_ALBO) { const r = albo[k].find(r => r.nome == albo.nome), via = NOMI_ALBO[k], cosa = `${via}/${albo.nome}`; if (!r || r.punti <= (CO.mandati[cosa] || 0)) continue;
      const d = await chiediServizio({ azione: 'segna', chiave: CO.chiave, tipo: via, nome: r.nome, punti: r.punti, esito: r.esito, liv: r.liv }); if (!CO.si) return; if (!d.errore) { CO.mandati[cosa] = r.punti; ricordaComune(); } else if (['parola', 'nome', 'troppi nomi'].includes(d.errore)) { CO.parola = true; return; } }
  })().finally(() => { CO.invio = null; });
}
/* chiede la lista e la mostra. giro: se intanto si è cambiata scheda la risposta vecchia non conta */
async function leggiComune() {
  const giro = ++CO.giro, k = quale; CO.stato = 'attesa'; mostraComune(); await mandaPunteggi(); const d = await chiediServizio({ azione: 'leggi', tipo: NOMI_ALBO[k], ...CO.si && { chiave: CO.chiave } }); if (giro != CO.giro) return;
  if (d.errore || !Array.isArray(d.righe)) CO.stato = 'guasto'; else { CO.stato = ''; CO.liste[k] = { righe: d.righe.slice(0, 30).map(r => ({ nome: pulito(r.nome), punti: Math.round(+r.punti) || 0, esito: String(r.esito || '').slice(0, 30), liv: Object.hasOwn(PER_LIVELLO, r.liv) ? r.liv : 'normale', mia: r.mia === true })), mio: d.mio && Number.isFinite(d.mio.posto) ? { posto: d.mio.posto, punti: +d.mio.punti } : null }; }
  if (fermo == 'classifica') scriviAlbo();
}
function mostraComune() {
  for (const b of $('doveAlbo').children) b.setAttribute('aria-pressed', (b.dataset.v == 'tutti') == CO.tutti); $('comune').hidden = !CO.tutti; $('doveSta').textContent = CO.tutti ? 'Qui ci sono i punteggi di chi ha scelto di partecipare.' : CO.si ? 'Partecipi alla classifica di tutti.' : 'Nome e punteggi restano su questo telefono.'; if (!CO.tutti) return; const l = CO.liste[quale], fuori = l?.mio && !l.righe.some(r => r.mia);
  $('statoCo').textContent = CO.stato == 'attesa' ? 'Cerco i punteggi di tutti.' : CO.stato ? 'Non riesco a collegarmi. Controlla la rete e riprova.' : CO.parola ? 'Questo nome non si può usare nella classifica di tutti. Scegline un altro.' : CO.si && !albo.nome ? 'Scrivi il tuo nome qui sotto per comparire in classifica.' : l?.mio ? `Sei al ${migliaia(l.mio.posto)}° posto con ${migliaia(l.mio.punti)} punti${fuori ? ', qui vedi i primi trenta' : ''}.` : CO.si ? 'Partecipi: il tuo prossimo punteggio comparirà qui.' : '';
  $('statoCo').hidden = !$('statoCo').textContent; $('riprovaCo').hidden = CO.stato != 'guasto'; $('invitoCo').hidden = CO.si; $('esciCo').hidden = !CO.si;
}
function vediTutti(si) { CO.tutti = si; if (si) leggiComune(); else CO.giro++; scriviAlbo(); }
function partecipa() { if (!albo.nome) { const n = $('classifica').querySelector('.nome'); $('statoCo').hidden = false; $('statoCo').textContent = 'Prima scrivi un nome, qui sotto.'; n.focus(); return; } CO.si = true; CO.chiave ||= nuovaChiave(); ricordaComune(); leggiComune(); }
async function esciComune() {
  CO.stato = 'attesa'; mostraComune(); await CO.invio; const d = await chiediServizio({ azione: 'togli', chiave: CO.chiave }); if (d.errore) { CO.stato = 'guasto'; return mostraComune(); } Object.assign(CO, { si: false, chiave: '', mandati: {}, liste: {} }); ricordaComune(); leggiComune();
}
$('doveAlbo').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) vediTutti(v == 'tutti'); }; $('partecipa').onclick = partecipa; $('esciCo').onclick = esciComune; $('riprovaCo').onclick = leggiComune;
