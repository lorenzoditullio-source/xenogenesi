// La partita in due: la schermata con il codice, il mondo passato da un telefono all'altro, i messaggi che lo tengono in pari

const RITMO2 = { vicini: 1 / 12, lontani: 1 / 5, terra: .25, terraSotto: .8, tutto: 2, silenzio: 3 };   // secondi fra un messaggio e l'altro; dopo quanti secondi di silenzio l'altro si dà per scollegato
Object.assign(DU, { conta: 0, colpi: [], batte: 0, terraT: 0, tuttoT: 0, bandT: 0, bandPrima: '', mia: null, contata: false });

/* ---------- la storia: quello che uno ha trovato vale per tutti e due. Si aggiunge soltanto, non si toglie mai ---------- */
const SEGNI2 = ['relic', 'rampino', 'tuta', 'caldo', 'corrente', 'strappata', 'stivali', 'spore'];
const bandiere = () => ({ h: SEGNI2.map(k => +!!H[k]), c: +(H.celle > 0), o: +(H.open > 0), s: STANZE.map(q => [+!!q.aperta, +!!q.piena]), n: [...AV.note], k: [...PA.casse], fu: FUOCHI.map((f, i) => +(!f.arena && !!PN.fuochi[i])), fa: FARI.map((f, i) => +(PN.fari[i] >= 1)), on: +!!PN.onda, w: +Q.won, vi: +PN.vinto, era: C.era, way: C.way, seen: [...H.seen], lo: AR.loro, li: Object.entries(MIGLIORIE).filter(([, m]) => m.di != 'mie').map(([k]) => [k, AR.liv[k]]) });
function fondi2(b) {
  if (!b || !Array.isArray(b.h)) return; const l = v => Array.isArray(v) ? v : [], prima = SEGNI2.map(k => !!H[k]);
  SEGNI2.forEach((k, i) => { if (b.h[i] && !(k == 'strappata' && H.tuta)) H[k] = true; }); if (H.tuta) H.strappata = false; if (b.c && !H.celle) { H.celle = 3; H.hp = massimo(); tanks(); }
  if (H.relic && !prima[0]) { relic.visible = false; if (insieme() && view == 'cave') { H.dark = 2.6; tone(2.4, .3, 180, 38); } say(`${nomeA()} ha preso la reliquia: portatela alla colonia.`, 6); }
  if (b.era > C.era && Object.hasOwn(FINALI, b.way)) { rafforza(() => { C.era = 2; C.way = b.way; }); $('epoch').hidden = true; trillo(); say(`La colonia entra nella seconda epoca, via ${b.way}. Il tuo raggio ora brucia le membrane.`, 8); }
  if (b.o && !(H.open > 0)) H.open = .01; if (mondo == 1) for (const i of l(b.seen)) if (Number.isInteger(i)) H.seen.add(i); STANZE.forEach((q, i) => { const [a, p] = l(l(b.s)[i]); if (a && !q.aperta) q.aperta = 1; if (p) q.piena = true; });
  for (const i of l(b.n)) if (MESSAGGI[i] && !AV.note.has(i)) { AV.note.add(i); MESSAGGI[i].g.visible = false; if (insieme()) parla(MESSAGGI[i].titolo, MESSAGGI[i].testo); scriviDiario(); } for (const i of l(b.k)) if (CASSE[i] && !PA.casse.has(i)) { PA.casse.add(i); CASSE[i].g.visible = false; }
  l(b.fu).forEach((k, i) => { if (k && FUOCHI[i] && !PN.fuochi[i]) PN.fuochi[i] = true; }); l(b.fa).forEach((k, i) => { if (k && FARI[i]) PN.fari[i] = 1; }); PN.aperto = PN.aperto || FARI.every((f, i) => PN.fari[i] >= 1); if (b.on) PN.onda = true; if (b.vi && !PN.vinto) { PN.vinto = true; PN.capo = null; }
  if (b.w && !Q.won) mortaLontano(); for (const k of l(b.lo)) if (Object.hasOwn(DOTAZIONI, k) && !AR.loro.includes(k)) AR.loro.push(k); for (const [k, n] of l(b.li)) if (Object.hasOwn(MIGLIORIE, k) && n > AR.liv[k]) rafforza(() => AR.liv[k] = clamp(Math.floor(n), 0, COSTI.length)); if (SEGNI2.some((k, i) => !!H[k] != prima[i])) { veste(); mostraStanze(); evo(); }
}

/* ---------- il mondo intero ---------- */
function mandaMondo() { DU.preso = 0; const f = fotografa(), resta = DU.nuova == 'resta'; DU.nuova = false; DU.ep++; DU.guida = true; DU.giro++; lentaPrima = DU.bandPrima = ''; DU.tuttoT = DU.terraT = 0; spedisci({ t: 'mondo', ep: DU.ep, giro: DU.giro, liv: imp.livello, nome: albo.nome, resta, sotto: +sonoSotto(), f }); }
function prendiMondo(m) {
  const f = integra(m.f); if (!f || !Object.hasOwn(LIVELLI, m.liv)) return finisci('I due giochi non si capiscono. Chiudetelo e riapritelo tutti e due, poi riprovate.');
  const mio = DU.on && m.resta ? { b: bandiere(), ar: copia(AR), hp: H.hp, x: H.p.x, z: H.p.z, yaw: H.yaw, v: view, mondo } : null, primo = !DU.on;
  if (primo) { if (pagina >= 0) saltaStoria(); salva(); DU.mia = { f: copia(fotografa()), ri: { ...RI } }; } avvia(false); Object.assign(DU, { guida: false, giro: m.giro, ep: m.ep, dato: 0, livello: m.liv, ev: DU.ev.filter(e => TENACI.has(e.e)) });
  for (const i of ['over', 'win']) $(i).hidden = true; ripristina(f); resetGuida(LEZIONI.length); DU.nuova = false; if (mio) { resetArsenale(mio.ar); fondi2(mio.b); H.hp = Math.max(1, mio.hp); if (mio.mondo == mondo) { posa(mio.x, mio.z); H.yaw = mio.yaw; } setView(mio.v); } else { H.hp = massimo(); posa(H.p.x + 1.2, H.p.z); setView('cave'); }
  document.body.classList.remove('racconto'); veil = 1; tanks(); hud(); if (primo) { chiudiCoppia(); say(`Sei nella partita di ${nomeA()}. ${AL.sotto ? 'Vi trovate nelle caverne.' : 'La colonia è in buone mani: esplora le caverne.'} Con Colonia cambi posto quando vuoi.`, 9); }
}
const saltaStoria = () => { pagina = -1; $('storia').hidden = true; document.body.classList.remove('racconto'); };

/* ---------- inizio e fine ---------- */
function avvia(capo) {
  if (DU.on) return; Object.assign(DU, { on: true, capo, guida: capo, giro: 0, conta: capo ? 2 : 1, ev: [], colpi: [], dato: 0, preso: 0, soccorso: 0, giu: false, nuova: false, batte: 0 }); if (capo) { DU.ep = 0; for (const l of [bugs, crew, foes, sites]) for (const o of l) o.id = undefined; if (!DU.contata) { DU.contata = true; contaUna('coppie'); } }
  document.body.classList.add('indue');
}
/* perche: scritto a chi gioca; vuoto se è una scelta sua */
function finisci(perche) {
  const era = DU.on, ospite = era && !DU.capo; taglia(); Object.assign(AL, { qui: false, sotto: false, down: 0, eta: 0, nome: '' }); scambia(false); Object.assign(DU, { on: false, guida: true, capo: false, ev: [], colpi: [], contata: false }); socia.visible = false; $('socio').hidden = true; for (const b of colpiA) b.o.visible = false; document.body.classList.remove('indue');
  if (H.down > 1.7) H.down = 1.7; for (const b of bugs) b.r = null; for (const l of [crew, foes]) for (const u of l) u.r = null;
  if (ospite && DU.mia) { const { f, ri } = DU.mia; DU.mia = null; if (TC.t >= 0) { TC.t = -1; $('titoli').hidden = true; } saltaStoria(); fermo = ''; for (const i of ['bivio', 'incontro', 'menu', 'carta', 'arsenale', 'spedizioni', 'classifica', 'coppia', 'epoch', 'over', 'win']) $(i).hidden = true; ripristina(f); Object.assign(RI, ri); veil = 1; salva(); }
  if (fermo == 'coppia') disegnaCoppia(perche); else if (perche) say(perche, 8); else if (era) say(ospite ? 'Eccoti di nuovo nella tua partita.' : 'Ora la partita continua senza compagnia.', 5);
}

/* ---------- i messaggi ---------- */
const ascolto = {
  stato(p) { if (p) finisci(p); else if (DU.on) say('La rete è caduta: mi ricollego da solo.', 5); if (fermo == 'coppia' && FILO.stato) disegnaCoppia(); },
  messaggio(m) {
    if (m.s == 'dentro') { spedisci({ t: 'ciao', nome: albo.nome, ep: DU.on ? DU.ep : 0 }); if (fermo == 'coppia') disegnaCoppia(); return; } if (m.s == 'entrato') { spedisci({ t: 'ciao', nome: albo.nome, ep: DU.on ? DU.ep : 0 }); return; }
    if (m.s == 'uscito') { if (!DU.on) return; AL.qui = false; say(`${nomeA()} non è più in linea.${DU.capo ? '' : ' Se non torna, dalla pausa puoi riprendere la tua partita.'}`, 7); return; }
    if (m.t == 'fine') { if (DU.on || FILO.ruolo == 'ospite') finisci(`${nomeA()} ha chiuso la partita in due.`); return; }
    if (m.t == 'ciao') { AL.nome = pulito(m.nome); if (FILO.ruolo != 'capo') return; const nuovo = !DU.on; if (nuovo) { if (pagina >= 0) saltaStoria(); avvia(true); } AL.qui = true; AL.eta = 0; if (nuovo && fermo == 'coppia') chiudiCoppia(); if (nuovo || m.ep != DU.ep) { mandaMondo(); say(`${nomeA()} gioca con te, nella tua partita.`, 5); } else { DU.tuttoT = DU.terraT = 0; lentaPrima = DU.bandPrima = ''; say(`${nomeA()} è di nuovo in linea.`, 4); } return; }
    if (m.t == 'mondo') { if (FILO.ruolo != 'ospite') return; AL.nome = pulito(m.nome); AL.qui = true; AL.eta = 0; AL.sotto = !!m.sotto; return prendiMondo(m); }
    if (m.t == 'giro' && DU.on && m.ep == DU.ep) ricevi(m);
  },
};
function ricevi(m) {
  const a = m.a; if (!Array.isArray(a) || a.length < 17 || !a.slice(1, 9).every(Number.isFinite)) return; const torna = !AL.qui; AL.qui = true; AL.eta = 0; if (torna) DU.bandPrima = lentaPrima = '';
  Object.assign(AL, { sotto: !!a[0], yaw: a[7], pitch: a[8], ground: !!a[9], hp: a[10], max: a[11] || 5, down: a[12] > 0 ? a[12] : 0, mondo: a[13], arma: Object.hasOwn(ARMI, a[14]) ? a[14] : 'raggio', scatto: !!a[15], tiro: !!a[16] }); AL.da.set(a[1], a[2], a[3]); AL.v.set(a[4], a[5], a[6]);
  /* chi muove le caverne: vale il passaggio più recente, a parità chi ha aperto la stanza */
  if (m.gu && DU.guida && (m.giro > DU.giro || m.giro == DU.giro && !DU.capo)) DU.guida = false; if (m.giro > DU.giro) DU.giro = m.giro;
  for (const e of Array.isArray(m.ev) ? m.ev.slice(0, 80) : []) if (e && Object.hasOwn(FATTI, e.e)) FATTI[e.e](e);
  if (DU.guida && view == 'cave') for (const c of Array.isArray(m.k) ? m.k.slice(0, 60) : []) { const b = c?.every?.(Number.isFinite) && bugs.find(q => q.id == c[0]); if (b) strike(b, c[1], c[2], c[3]); }
  if (m.b) fondi2(m.b); if (!DU.guida && m.g) leggiGrotta(m.g); if (!DU.capo) { if (m.c) leggiTerra(m.c); } else if (Number.isFinite(m.d)) { C.ore = Math.max(0, C.ore + m.d - DU.preso); DU.preso = m.d; }
}
const sonoSotto = () => view == 'cave' && pagina < 0 && fermo != 'titoli' && !C.over;
function invia() {
  const p = H.p, v = H.v, io = [+sonoSotto(), tondo(p.x), tondo(p.y), tondo(p.z), tondo(v.x), tondo(v.y), tondo(v.z), tondo(H.yaw), tondo(H.pitch), +H.ground, tondo(H.hp), massimo(), tondo(Math.max(0, H.down)), mondo, AR.arma, +(SC.t > 0), +!!H.tiro], m = { t: 'giro', ep: DU.ep, giro: DU.giro, gu: +DU.guida, a: io };
  if (ingorgo()) return; const tutto = (DU.tuttoT -= DU.passo) <= 0; if (DU.guida && (view == 'cave' && (insieme() || tutto) || DU.saluto)) m.g = fotoGrotta(tutto || DU.saluto || !insieme()); if (tutto) DU.tuttoT = RITMO2.tutto; DU.saluto = false;
  if (DU.capo && (DU.terraT -= DU.passo) <= 0) { DU.terraT = AL.sotto ? RITMO2.terraSotto : RITMO2.terra; m.c = fotoTerra(false); } if (!DU.capo) m.d = DU.dato; const b = bandiere(), s = JSON.stringify(b); if (s != DU.bandPrima) m.b = b;
  if (DU.ev.length) m.ev = DU.ev.slice(0, 60); if (DU.colpi.length) m.k = DU.colpi.slice(0, 50); if (!spedisci(m)) return; DU.ev.splice(0, 60); DU.colpi.length = 0; if (m.b) DU.bandPrima = s;
}

/* ---------- a ogni passo ---------- */
let eraSotto = false;
function stepDue(dt) {
  if (DU.invito && !fermo && pagina < 0 && !trans && !FILO.stato && !DU.on) { const c = DU.invito; DU.invito = ''; history.replaceState(null, '', location.pathname); apriCoppia(); $('codiceDue').value = c; } if (!DU.on) return;
  if ((AL.eta += dt) > RITMO2.silenzio && AL.qui) { AL.qui = false; say(`${nomeA()} non risponde: aspetto.`, 5); } if (DU.nuova && DU.capo) mandaMondo();
  seguiAltra(dt); turni(); aiuta(dt); if (view == 'cave') stepColpiA(dt); const s = sonoSotto(); if (eraSotto && !s) { DU.saluto = true; DU.batte = 0; } eraSotto = s; DU.passo = insieme() && s ? RITMO2.vicini : RITMO2.lontani; if ((DU.batte -= dt) <= 0) { DU.batte = DU.passo; invia(); }
}

/* ---------- la schermata ---------- */
function apriCoppia() { if (fermo == 'pausa') continua(); if (fermo || pagina >= 0 || SF.on || C.over) return; fermo = 'coppia'; for (const k in keys) keys[k] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock(); $('coppia').hidden = false; $('coppia').scrollTop = 0; disegnaCoppia(); }
function chiudiCoppia() { if (fermo != 'coppia') return; fermo = ''; $('coppia').hidden = true; document.activeElement?.blur(); }
function disegnaCoppia(testo) {
  const s = FILO.stato, capo = FILO.ruolo == 'capo'; $('sceltaDue').hidden = !!s; $('attesaDue').hidden = !(s && capo && !DU.on); $('esciDue').hidden = !s; $('esciDue').textContent = DU.on ? 'Esci dalla partita in due' : 'Chiudi la stanza'; $('lettere').textContent = s == 'cerco' ? '' : FILO.codice;
  $('comeDue').textContent = testo || (DU.on ? `Giochi con ${nomeA()}. ${DU.capo ? 'La partita è la tua.' : 'Uscendo ritrovi la tua partita dov’era.'}` : s == 'cerco' ? capo ? 'Apro la stanza…' : 'Cerco la stanza…' : s ? 'Manda questo codice al tuo amico. La stanza resta aperta: puoi tornare al gioco mentre arriva.' : 'Nello stesso mondo, ognuno dal suo telefono: insieme nelle caverne, oppure uno esplora e l’altro difende la colonia.');
}
$('apriDue').onclick = apriCoppia; $('chiudiDue').onclick = chiudiCoppia; $('creaDue').onclick = () => { allaccia(codiceNuovo(), 'capo', ascolto); disegnaCoppia(); };
$('entraDue').onsubmit = e => { e.preventDefault(); const c = $('codiceDue').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length != 4) return disegnaCoppia('Il codice è di quattro lettere.'); document.activeElement?.blur(); allaccia(c, 'ospite', ascolto); disegnaCoppia(); };
$('esciDue').onclick = () => { spedisci({ t: 'fine' }); finisci(''); if (fermo == 'coppia') { disegnaCoppia(); chiudiCoppia(); } };
$('invitaDue').onclick = async () => { const text = `Giochiamo insieme a Xenogenesi! Apri il gioco, tocca Pausa e poi «Gioca in due». Il codice è ${FILO.codice}.`, url = `${SITO}?stanza=${FILO.codice}`, b = $('invitaDue'); try { if (navigator.share) await navigator.share({ title: 'Xenogenesi', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = 'Copiato: incollalo in un messaggio'; } } catch (e) { if (e?.name != 'AbortError') b.textContent = 'Detta il codice al tuo amico'; } };
addEventListener('keydown', e => { if (fermo != 'coppia' || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (e.code == 'Escape' && !e.repeat) chiudiCoppia(); }, true);
/* chi apre il gioco dall'invito trova il codice già scritto. Resta nell'indirizzo finché non serve: se il gioco si aggiorna all'avvio non va perso */
{ const c = new URLSearchParams(location.search).get('stanza')?.toUpperCase(); if (/^[A-Z]{4}$/.test(c || '')) DU.invito = c; }
