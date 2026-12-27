# Come sviluppare il gioco

Il gioco cresce a tappe. Ogni tappa finisce con qualcosa che si può giocare, così puoi provarla e decidere se cambiare strada prima di andare avanti.

## Dove siamo

Funzionano: l'introduzione alla storia, una partita completa dal pozzo alla vittoria, le due visuali, la colonia che vive mentre esplori e cresce di livello, con poteri e missioni, il deserto da scoprire sotto la tempesta con covi e spedizioni, nove specie di ragni, la Matriarca, un secondo pianeta con il Guardiano e due finali, una reliquia, la seconda epoca con tre vie, le ondate sempre più grandi, computer e telefono, il programma da installare su Windows. La partita si salva da sola nel browser e, se la colonia cade, si riparte dall'ondata persa. La grotta ha tre zone laterali con rampino, tuta e celle di energia. Manca la musica. La prossima è la tappa 2.

## Tappa 1. Una partita che si può vincere (costruita)

- La Matriarca combatte in tre fasi: falci, sputi di acido, carica, salto dal soffitto e covata. Si ferisce colpendo l'occhio quando urla o quando resta stordita.
- Schermata di vittoria con durata, ondate respinte, ragni abbattuti e via scelta. Da lì si comincia una nuova partita.

Resta una verifica che nessuna prova automatica può fare: guardare una persona che non conosce il gioco e vedere se arriva in fondo da sola, in circa 10 minuti. Se si blocca, i numeri dello scontro stanno in cima a `js/queen.js`.

## Tappa 2. Il circolo completo

- Rampino, nella cripta: raggiunge la galleria alta (costruito, in `js/stanze.js`).
- Tuta sigillata, nella galleria alta: permette di camminare nell'acido e raggiungere il fondo del lago (costruita, in `js/stanze.js`).
- Zone enormi da esplorare e luoghi da scoprire nel deserto (costruiti, in `js/paesaggi.js`).
- Tempesta, covi e spedizioni con sei reperti (costruiti, in `js/tempesta.js`, `js/covi.js` e `js/spedizioni.js`).
- Terza epoca, con un edificio e una truppa diversi per ogni via.
- Salvataggio nel browser: si riprende da dove si era rimasti (costruito, in `js/salva.js`).
- Ripartenza dall'ondata persa quando la colonia cade, con un consiglio (costruita, in `js/caduta.js`).

Fatta quando una partita dura 20-30 minuti e le tre vie si giocano in modo diverso.

## Tappa 3. Più specie, più scelte

Nuovi ragni, uno alla volta, ognuno con un modo diverso di mettere in difficoltà:

- **Tessitrice**: lancia ragnatele che rallentano, spinge a muoversi prima di sparare (costruita, vive su Nivalis).
- **Scavatore**: sparisce sotto terra ed esce alle spalle, si riconosce dalla polvere.
- **Mimetico**: quasi invisibile finché resta fermo, lo tradiscono gli occhi.
- **Portascudo**: protegge gli altri, si colpisce solo di fianco.

In superficie: una seconda risorsa ricavata dai ragni abbattuti, tecnologie da scegliere. I nidi minori da distruggere ci sono già.

## Tappa 4. Atmosfera e comodità

- Musica che cresce quando il pericolo si avvicina.
- Pausa, volume, velocità della visuale, difficoltà (costruite, in `js/impostazioni.js`); la qualità grafica si regola da sola.
- Guida ai primi passi nella grotta, un comando alla volta (costruita, in `js/guida.js`).
- Sfida a ondate dopo il finale, con risultato da mandare agli amici (costruita, in `js/sfida.js`).
- Musica che cresce col pericolo (costruita, in `js/musica.js`).
- Partita in due, nello stesso mondo (costruita, in `js/filo.js`, `js/compagno.js`, `js/insieme.js`, `js/due.js` e `servizio/stanza.mjs`).
- Classifica di tutti i telefoni (costruita, in `js/comune.js` e `servizio/`).
- Nome del giocatore e classifica sul dispositivo (costruiti, in `js/classifica.js`).
- Messaggi di Varga in uno spazio loro (costruiti, in `js/voce.js`).
- Meno strada a vuoto (costruito, in `js/ritmo.js`).
- Schivata e ragni che si slanciano (costruiti, in `js/schivata.js`).
- Due strade per ogni arma e per tre difese, pagate con l'ambra (costruite, in `js/strade.js`).
- Freccia verso la prossima tappa e obiettivi incrociati fra caverne e colonia (costruiti, in `js/obiettivi.js`).

## Tappa 5. Prova con altre persone e versione 1.0

- Manda il link a cinque persone e guarda dove si fermano, dove muoiono, quando smettono.
- Regola i numeri: quasi tutti stanno in `js/specie.js` e all'inizio dei blocchi di `js/colony.js`.
- Scegli la licenza e controlla che il nome «Xenogenesi» sia libero, se vuoi vendere il gioco.
- Oltre al sito, puoi caricarlo su itch.io, dove chi cerca giochi indipendenti lo trova. Accetta sia la versione per browser sia l'installatore per Windows.
- Se lo distribuisci ad altri come programma, compra una firma digitale: senza, Windows avvisa che l'autore è sconosciuto.

## Il lavoro sotto il cofano

Non serve subito, ma conviene sapere quando fare ogni passo.

- **Moduli e Vite**: quando il codice raddoppia o lavora più di una persona. Oggi i file si caricano in ordine, senza passaggi intermedi, e per questa dimensione è un vantaggio.
- **Modelli fatti con Blender**: se vuoi creature più dettagliate di quelle generate dal codice. Le ossa e l'animazione restano le stesse.
- **Un solo disegno per tutti i piccoli**: quando le ondate superano la cinquantina di nemici e i telefoni rallentano.

## Il metodo

1. Descrivi una sola cosa che vuoi, come hai fatto con i ragni.
2. Claude la costruisce in una copia separata del progetto e aggiunge una prova automatica.
3. GitHub esegue tutte le prove e la modifica entra solo se passano.
4. Il sito si aggiorna, la provi sul telefono e dici che cosa cambiare.
