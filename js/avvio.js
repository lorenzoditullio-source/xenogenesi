// Se l'avvio fallisce: la scheda grafica può interrompersi mentre il gioco si prepara. Si riprova da capo, poi lo si dice

{
  const conta = n => { try { if (n === undefined) return +sessionStorage.avvii || 0; n ? sessionStorage.avvii = n : sessionStorage.removeItem('avvii'); } catch { return 9; } };   // 9: senza memoria non si ricarica da soli
  let manca = false; addEventListener('error', e => { if (e.target.tagName == 'SCRIPT') manca = true; }, true);   // un file del gioco non si è scaricato
  addEventListener('load', () => {   // qui tutti i file sono stati eseguiti: se il gioco è pronto window.__x esiste, e gli errori di altri programmi non contano
    if (window.__x) { conta(0); return; }
    const n = conta(); if (!manca && n < 3) { conta(n + 1); setTimeout(() => location.reload(), 500 * (n + 1)); return; }
    const t = document.getElementById('lt'), b = document.createElement('button'); conta(0); t.textContent = manca ? 'Non riesco a scaricare il gioco. Controlla la connessione, poi riprova.' : 'La grafica 3D non risponde. Chiudi le altre schede e i programmi pesanti, poi riprova.';
    b.textContent = 'Riprova'; b.onclick = () => location.reload(); t.after(b);
  });
}
