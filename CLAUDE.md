# Note per chi lavora al codice con Claude Code

Gioco 3D da browser, senza compilazione: script classici caricati in ordine da `index.html`, Three.js r159 dalla rete. Descrizione dei file in `README.md`, tappe in `docs/sviluppo.md`.

- **Lingua**: testi del gioco, commenti, documenti e messaggi in italiano semplice.
- **Prove**: `npm test` (circa un minuto), `SOLO="parte del nome" npm test` per una sola. Ogni nuova meccanica aggiunge una prova nel file del suo argomento dentro `test/` (la colonia in `test/colonia.js`, tempesta, covi e spedizioni in `test/esplora.js`, la sconfitta in `test/caduta.js`). Su GitHub le prove sono divise su quattro macchine: un file `*.test.js` nuovo va aggiunto anche in `.github/workflows/prove.yml`. `test/avvio.test.js` controlla l'avvio e la copia per il programma.
- **Simulare**: con `window.__manual = true` il ciclo automatico è fermo e `__x.step(1/60)` fa avanzare il gioco di un fotogramma, `__x.draw()` lo disegna. Così minuti di partita si provano in pochi secondi.
- **Convenzioni**: metri e secondi; il davanti di ogni corpo è -Z; `yaw` cresce in senso antiorario; per i ragni `y` è l'altezza dei piedi.
- **Animazione**: nessun movimento a frequenza fissa. Il passo avanza con la distanza percorsa e il piede a terra resta fermo nel mondo. Dopo uno spostamento improvviso usare `replant` (ragni) o `A.q.fresh = true` (bipedi).
- **Prestazioni**: un solo disegno per creatura, oggetti riutilizzati, tetto ai nemici (`CROWD`) e alle truppe. Niente nuove allocazioni a ogni fotogramma.
- **Programma per Windows**: sta in `pc/` (Electron) e contiene una copia del gioco fatta da `pc/prepara.js`, senza nulla preso dalla rete. Se una pagina nuova carica qualcosa da fuori, va aggiunto lì. Prova: `npm run prova` dentro `pc`. L'installatore lo costruisce GitHub quando su `main` cambia `version` in `package.json`.
- **Installazione dal browser**: `sw.js` tiene una copia di tutti i file del gioco. Dopo ogni modifica ai file lanciare `npm run impronta`, altrimenti chi ha installato il gioco resta alla versione vecchia (una prova lo controlla). Un file nuovo va aggiunto all'elenco in `sw.js`.
- **Foto**: ogni cosa che si costruisce, si addestra o si compra ha la sua foto in `foto/oggetti.webp`, scattata ai modelli veri. Una voce nuova va aggiunta all'elenco `FOTO` in `js/foto.js` e in posa in `strumenti/studio.js`; dopo una modifica ai modelli lanciare `npm run foto` e poi `npm run impronta`.
- **Vedute**: ogni meta di `METE` (`js/spedizioni.js`) ha il suo paesaggio in `strumenti/vedute.js`, con lo stesso nome; finiscono in `foto/mete.webp`, due per riga nell'ordine di `METE`. Le scatta sempre `npm run foto`.
- **Tempesta**: `coperto(x, z)` dice se un punto non è ancora stato visto, `rivela(x, z, r)` lo scopre. I covi hanno i campi dei ragni che servono a chi spara (`c.covo` li distingue) ma non stanno in `foes`: chi colpisce ad area deve contarli a parte.
- **Limite delle truppe**: si conta con `tutti()`, che comprende chi è in spedizione, non con `crew.length`.
- **Missioni**: si salvano per `id`. Si possono aggiungere o spostare; un `id` già uscito non si cambia.
- **Edifici**: i numeri stanno in `EDIFICI` (`js/edifici.js`), un valore per livello; `val(s, 'danno')` legge quello del livello in cui si trova. I primi quattro di `sites` sono fissi, il Nucleo è `sites[0]` e la Caserma `sites[1]`.
- **Salvataggi**: ogni nuovo stato della partita (oggetti trovati, zone aperte, edifici) va aggiunto in `js/salva.js` sia a `fotografa` sia a `ripristina`, con un valore di riserva per i salvataggi vecchi.
- **Sconfitta**: prima di ogni ondata `ricorda()` (`js/caduta.js`) tiene da parte una fotografia della partita. Se la colonia cade, `soccorsa()` mescola quella di allora (la superficie) con quella di adesso (esplorazione, punti, mappa). Un nuovo stato della superficie salvato in `js/salva.js` va aggiunto anche lì, altrimenti dopo una sconfitta non torna indietro.
- **Modifiche**: una cosa per volta, in un ramo separato, con proposta di modifica e prove verdi prima di unire a `main`. `main` è il sito pubblicato.
