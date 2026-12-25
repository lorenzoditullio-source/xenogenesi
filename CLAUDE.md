# Note per chi lavora al codice con Claude Code

Gioco 3D da browser, senza compilazione: script classici caricati in ordine da `index.html`, Three.js r159 dalla rete. Descrizione dei file in `README.md`, tappe in `docs/sviluppo.md`.

- **Lingua**: testi del gioco, commenti, documenti e messaggi in italiano semplice.
- **Prove**: `npm test` (circa mezzo minuto). Ogni nuova meccanica aggiunge una prova in `test/gioco.test.js`.
- **Simulare**: con `window.__manual = true` il ciclo automatico è fermo e `__x.step(1/60)` fa avanzare il gioco di un fotogramma, `__x.draw()` lo disegna. Così minuti di partita si provano in pochi secondi.
- **Convenzioni**: metri e secondi; il davanti di ogni corpo è -Z; `yaw` cresce in senso antiorario; per i ragni `y` è l'altezza dei piedi.
- **Animazione**: nessun movimento a frequenza fissa. Il passo avanza con la distanza percorsa e il piede a terra resta fermo nel mondo. Dopo uno spostamento improvviso usare `replant` (ragni) o `A.q.fresh = true` (bipedi).
- **Prestazioni**: un solo disegno per creatura, oggetti riutilizzati, tetto ai nemici (`CROWD`) e alle truppe. Niente nuove allocazioni a ogni fotogramma.
- **Modifiche**: una cosa per volta, in un ramo separato, con proposta di modifica e prove verdi prima di unire a `main`. `main` è il sito pubblicato.
