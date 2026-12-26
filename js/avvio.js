// Se l'avvio fallisce: la scheda grafica può interrompersi mentre il gioco si prepara. Si riprova da capo, poi lo si dice

{
  const conta = n => { try { if (n === undefined) return +sessionStorage.avvii || 0; n ? sessionStorage.avvii = n : sessionStorage.removeItem('avvii'); } catch { return 9; } }; let fallito = false;   // 9: senza memoria non si ricarica da soli
  addEventListener('error', e => {
    const file = e.target.tagName; if (window.__x || fallito || file && file != 'SCRIPT') return; fallito = true;   // il gioco è già partito, oppure manca solo il carattere
    const n = conta(); if (!file && n < 3) { conta(n + 1); setTimeout(() => location.reload(), 500 * (n + 1)); return; }
    const t = document.getElementById('lt'), b = document.createElement('button'); conta(0); t.textContent = file ? 'Non riesco a scaricare il gioco. Controlla la connessione, poi riprova.' : 'La grafica 3D non risponde. Chiudi le altre schede e i programmi pesanti, poi riprova.';
    b.textContent = 'Riprova'; b.onclick = () => location.reload(); t.after(b);
  }, true);
  addEventListener('load', () => { if (window.__x) conta(0); });
}
