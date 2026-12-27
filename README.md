# Xenogenesi

Un gioco 3D che si apre nel browser oppure si installa su Windows. Unisce tre idee: la colonia da costruire e difendere in tempo reale, la civiltà che avanza per epoche e l'esplorazione di caverne in terza persona. Le due parti vivono insieme: mentre esplori, la colonia continua a estrarre cristalli e a difendersi.

È un prototipo che si gioca dall'inizio alla vittoria. Oggi ci sono due pianeti, una reliquia, la seconda epoca con tre vie, una colonia con undici edifici che crescono di livello, un deserto coperto da una tempesta da esplorare, sei spedizioni, nove specie di ragni, gli scontri con la Matriarca e il Guardiano e due finali. Il percorso verso la versione completa è in [docs/sviluppo.md](docs/sviluppo.md), l'idea di partenza in [docs/progetto.md](docs/progetto.md).

## Comandi

| | Computer | Telefono |
|---|---|---|
| Muoversi | W A S D o frecce | leva a sinistra |
| Guardare e mirare | clic nella scena, poi mouse | trascina il dito |
| Saltare | spazio, tenuto premuto si sale di più | Salta |
| Schivare | C o Maiusc, nella direzione in cui corri | Schiva |
| Sparare | clic o F | Spara |
| Cambiare arma | Q, rotella o 1-4 | pulsante blu con il nome dell'arma |
| Arsenale | R | Arsenale, in alto |
| Cambiare visuale | V | pulsante rosso in alto |
| Selezionare le truppe | trascina un riquadro | tocca un'unità |
| Mandarle in un punto | clic sul terreno | tocca il terreno |
| Costruire | scegli l'edificio, poi clic sul terreno o «punto consigliato» | uguale, toccando |
| Migliorare un edificio | clic sull'edificio | tocca l'edificio |
| Spostare la vista | WASD, o clic sulla mappa | trascina il dito, o tocca la mappa |
| Aprire la mappa con il significato dei segni | M | tocca la mappa (nelle caverne) o Pausa |
| Avvicinare e allontanare | rotella | due dita |

## Giocare in due

Da Pausa, «Gioca in due». Uno crea una stanza e manda il codice di quattro lettere, l'altro lo scrive e tocca Entra: si ritrova nella partita di chi l'ha invitato. Non serve registrarsi e non c'è una chat.

- Il mondo è uno solo: stessi ragni, stessi cristalli, stessa colonia, stessa storia. Ognuno sta dove vuole, insieme nelle caverne oppure uno sotto e uno in superficie, e cambia quando vuole.
- Chi cade resta a terra finché l'altro gli resta accanto un paio di secondi. Se cadono tutti e due si riparte dal riparo.
- Chi è alla colonia può mandare energia a chi esplora, con il pulsante «Energia».
- La reliquia, i messaggi, le casse, gli edifici e la vittoria valgono per tutti e due. Le armi e i punti dell'Arsenale restano di ciascuno.
- In due il mondo non si ferma: con un menu aperto nessuno può colpirti, ma lo sciame va avanti.
- La partita è di chi ha aperto la stanza e si salva sul suo dispositivo. Chi è ospite, quando esce, ritrova la propria dov'era.
- Se la rete cade il gioco si ricollega da solo. Senza rete si gioca da soli come sempre.

## I primi passi

Chi comincia trova una guida in sei passi: guardarsi intorno, correre, sparare al primo ragno, attraversare l'acido, seguire la mappa fino alla reliquia, salire alla colonia. Dice un comando alla volta, lo fa pulsare sullo schermo e va avanti quando l'hai usato. Una freccia indica il ragno, la colonna o la reliquia, e se sono alle spalle dice da che parte girarsi. Chi sa già giocare non viene trattenuto: i passi superati si saltano da soli.

Finché la guida è aperta i ragni ti notano più da vicino e l'ultima cella di energia non si perde. Dopo la reliquia valgono le regole di sempre.

Si chiude con il pulsante Chiudi (al computer anche con G) e si riapre da Pausa, «Ripeti la guida», senza perdere la partita. Finita o chiusa, nelle partite nuove non torna.

## La storia

La partita si apre con quattro brevi pagine sopra scene vere del gioco: l'arrivo, lo sciame, il pozzo, la reliquia. Si sfogliano con i pulsanti, toccando la scena, con Invio o con le frecce; Esc le salta. Finché leggi il mondo resta fermo. Titoli e testi sono in cima a `js/storia.js`.

### Caverne e colonia, avanti e indietro

Quello che trovi sotto fa crescere la colonia, quello che costruisci sopra apre la strada sotto:

| Dove | Che cosa si fa | Che cosa apre |
|---|---|---|
| Caverne | attraversi il lago e prendi la reliquia, che è spenta | la nuova epoca |
| Colonia | scegli la via: la reliquia si accende e il raggio brucia le membrane | la cripta |
| Caverne | nella cripta trovi il rampino, la lega dei Primi e 100 cristalli | il Nucleo al livello 2 |
| Colonia | il Nucleo al livello 2 dà corrente agli anelli del rampino, e accende il raggio orbitale | la galleria alta |
| Caverne | nella galleria trovi una tuta strappata e un cristallo gelido | l'infermeria la ricuce, il Pilone |
| Colonia | l'infermeria ricuce la tuta | il fondo del lago acido |
| Caverne | nel fondo trovi tre celle di energia e il veleno | il Mortaio |
| Colonia | punti il raggio orbitale sul pozzo e la grande membrana brucia | la Matriarca |

Fuori dalla strada principale, le fibre della foresta servono per la Caserma al livello 3 e il sigillo della necropoli per il Nucleo al livello 3. Su Nivalis il radar al livello 2 fa accendere i fari in un attimo.

La striscia in alto dice sempre la prossima cosa da fare e dove. Una freccia porta al punto giusto sotto terra; nella colonia indica l'edificio o fa pulsare il pulsante. Quando è ora di cambiare ambiente pulsa il pulsante rosso. Un pulsante ancora chiuso dice che cosa manca e dove trovarlo. Se mancano i cristalli la striscia propone che cosa fare intanto.

Il rampino si usa guardando un anello acceso e premendo E, il tasto destro o il pulsante Rampino.

Mira e movimento sono indipendenti. Al computer si corre con WASD e si mira con il mouse; sul telefono la leva sinistra muove, mentre con il pollice destro si tiene premuto Spara (o Salta, o Rampino) e si trascina per mirare. Si può mirare anche trascinando in qualunque punto libero dello schermo.

Il pulsante Pausa (o Esc, o P) ferma tutto e apre le impostazioni: volume, velocità della visuale, grandezza dei pulsanti sul telefono, difficoltà. La pausa arriva da sola se esci dal gioco.

La partita si salva da sola ogni pochi secondi e quando esci. Riaprendo il gioco scegli se riprenderla o ricominciare. Il salvataggio resta su quel dispositivo e in quel browser: cancellando i dati del sito si perde.

## La colonia

La prima volta che sali, una guida in tre passi fa costruire una torretta, addestrare un soldato e muovere la squadra.

Ogni pulsante ha la foto di ciò che costruisce. L'anteprima è azzurra dove si può costruire e rossa dove non si può, con il motivo. Toccando un edificio si apre la sua scheda: foto del prossimo livello, che cosa migliora, quanto costa. Ogni edificio ha tre livelli e cambia aspetto.

| Edificio | Cristalli | A che cosa serve |
|---|---|---|
| Nucleo | c'è dall'inizio | è il cuore: salendo regge più difese, si ripara e sblocca mortaio, pilone e poteri |
| Caserma | c'è dall'inizio | addestra le truppe. Al livello 2 sblocca medico e camminatore, per il 3 servono le fibre della foresta |
| Estrattore | 75 | raccoglie cristalli, va messo accanto a quelli azzurri, al massimo tre per giacimento |
| Torretta | 100 | spara da sola ai ragni dentro il suo cerchio |
| Infermeria | 120 | cura le truppe vicine e ripara la colonia |
| Radar | 120 | mostra quali ragni arrivano nella prossima ondata e la rallenta, dirada la tempesta, apre le spedizioni: una squadra fuori per ogni livello |
| Mortaio | 150, Nucleo 2 e veleno | colpisce da lontano gruppi interi, ma non chi è vicino |
| Pilone | 110, Nucleo 2 e cristallo gelido | gela il terreno e rallenta i ragni |
| Bastione, Osservatorio, Germoglio | arrivano con la nuova epoca | uno per ogni via |

| Truppa | Cristalli | A che cosa serve |
|---|---|---|
| Soldato | 50 | va dove clicchi e spara con l'arma che gli assegni |
| Medico | 70, Caserma 2 | segue la squadra e cura il compagno messo peggio |
| Camminatore | 130, Caserma 2 | spara lontano e regge molti colpi |

Migliorando il Nucleo arrivano tre poteri, che si ricaricano da soli: il **raggio orbitale** brucia tutto in un cerchio, i **rinforzi** portano tre soldati con una capsula, lo **scudo** ferma ogni danno alla colonia per dodici secondi.

Le truppe vicine alla base la difendono da sole: corrono verso i ragni che si avvicinano e poi tornano al loro posto. Chi hai mandato lontano resta dove gli hai detto.

In alto c'è sempre una **missione**: ce ne sono diciassette, una alla volta, e ognuna fa scoprire una cosa nuova in cambio di cristalli o punti.

### Se la colonia cade

Un attimo prima di ogni ondata il gioco si ricorda la base. Se il Nucleo cede puoi scegliere:

- **Riparti dall'ondata**: edifici, truppe e cristalli tornano com'erano prima dell'attacco, il Nucleo è riparato, il campo è libero e hai 45 secondi per prepararti. Se i cristalli sono pochi ne arrivano altri dall'orbita, di più se cadi di nuovo sulla stessa ondata. Quello che hai trovato esplorando, i punti e le armi restano.
- **Ricomincia dalla prima ondata**: tieni la base com'è adesso e lo sciame torna piccolo.

Se la colonia era già in rovina quando è uscita l'ondata, si torna un po' più indietro, all'ultimo momento buono, al massimo di due ondate. La schermata dà anche un consiglio su che cosa è mancato. Puoi chiudere il gioco: riaprendolo riparti da lì.

### La tempesta

Il deserto è coperto da una tempesta di sabbia. Si dirada dove passa la squadra, intorno agli edifici e con il radar, e ciò che hai scoperto resta scoperto. Sotto la sabbia non si può costruire. Dentro ci sono:

- **quattordici frammenti** caduti dal cielo, 25 cristalli l'uno: basta passarci vicino
- **tre covi**, riconoscibili dal bagliore rosso. Dalla sesta ondata ognuno manda una parte dello sciame da un'altra direzione. Sono difesi e sputano acido: servono almeno 12 soldati, oppure torrette, mortai o raggio orbitale. Distrutto un covo arrivano 140 cristalli e 20 punti, e le ondate diventano più piccole
- due giacimenti in più e i cinque luoghi da scoprire

### Le spedizioni

Con il radar compare il pulsante **Esplora**. Scegli una meta oltre la tempesta e una capsula porta via i soldati che servono. Quando arrivano ti chiedono un ordine: tornare tutti con i cristalli, oppure rischiare per un reperto che vale per tutta la partita.

| Meta | Soldati | Radar | Senza rischiare | Reperto | Che cosa si rischia |
|---|---|---|---|---|---|
| L'Aurora | 2 | 1 | 130 cristalli | Reattore: gli estrattori rendono il 15% in più | uno non torna |
| Il cratere di vetro | 3 | 1 | 160 cristalli | Lente: il raggio orbitale è più largo e torna prima | tornano ustionati |
| L'oasi sepolta | 3 | 1 | 150 cristalli | Fiore: le truppe guariscono da sole, piano | uno non torna |
| La torre dei Primi | 4 | 2 | 30 punti | Tavola: i ragni danno la metà dei punti in più | parte subito un'ondata |
| Il cimitero dei Colossi | 5 | 2 | 230 cristalli | Placca: la colonia subisce un quarto dei danni in meno | un Titano li segue a casa |
| La faglia | 6 | 3 | 40 punti | Feromone: in superficie i ragni mordono un quarto in meno | due non tornano |

Intanto la base ha qualche difensore in meno. Dove hai già preso il reperto puoi tornare per altri cristalli.

Lo sciame cresce: dopo le prime ondate i ragni sono più robusti e ogni cinque arriva un Titano. Quando esplori le caverne questa crescita si ferma, le ondate rallentano e la caserma rimpiazza da sola i soldati caduti, finché ci sono cristalli.

I numeri degli edifici, delle truppe e dei poteri sono in cima a `js/edifici.js` e `js/poteri.js`, le missioni in `js/missioni.js`, i covi in `js/covi.js`, mete e reperti in `js/spedizioni.js`.

## La storia

La comandante Varga è scesa sei giorni prima di te e ha lasciato tredici messaggi suoi e di Renzi, nove nelle caverne e quattro sul secondo pianeta. Ogni messaggio dà 6 punti per l'Arsenale e finisce nel diario, che si apre dalla pausa. L'obiettivo del momento è sempre scritto sullo schermo. L'introduzione si può rivedere quando vuoi: pausa, poi «Rileggi la storia». La partita resta com'è.

### Mondi da esplorare

- **La foresta di funghi**: una caverna enorme a destra dell'inizio, aperta da subito. In fondo ci sono le spore vive: dopo un po' di quiete l'energia torna da sola.
- **La necropoli dei Primi**: a sinistra, dietro una membrana che cede al raggio termico. In fondo ci sono gli stivali del doppio salto.
- **Il deserto**: cinque luoghi segnalati sulla mappa, sotto la tempesta. Manda la squadra: dalla sabbia escono ragni, ma si trovano cristalli, punti e soldati.
- **Undici casse** della squadra di Varga, fra caverne e Nivalis: ognuna dà 12 punti e una cella di energia.

Mentre sei sotto terra le ondate contro la colonia arrivano più lentamente.

Battuta la Matriarca, in fondo alla sua sala si accende un portale per **Nivalis**, il mondo ghiacciato dei Primi:

- il freddo sale di continuo e al massimo toglie energia. I bracieri si accendono quando ti avvicini, scaldano e fanno da punto di ripartenza
- un crepaccio si attraversa saltando sui pilastri, o con il rampino
- tre fari si accendono restando nel loro cerchio: ognuno sveglia un agguato, insieme fanno crollare il muro di ghiaccio. Tre cristalli sul muro dicono quanti ne sono accesi
- nella cittadella il Guardiano è protetto dal ghiaccio, che si scioglie solo se atterra vicino a un braciere acceso
- accanto al Cuore ti aspetta Varga, con una scelta che porta a due finali. Poi i titoli di coda, che si rivedono dalla pausa

Una freccia porta sempre alla prossima cosa da fare e dice quanti metri mancano. Se il punto è alle tue spalle sta di lato e dice da che parte girarti.

Dal portale si può tornare indietro, e la colonia resta raggiungibile in ogni momento.

## L'arsenale

Ogni ragno abbattuto dà punti, il doppio se cade nelle caverne. Si spendono nell'Arsenale, che ferma il mondo mentre scegli.

| Esploratrice | Punti | A che cosa serve |
|---|---|---|
| Raggio | si parte con questo | veloce e preciso |
| Ventaglio | 25 | sette colpi insieme, solo da vicino |
| Lancia | 40 | un colpo potente che attraversa i ragni in fila |
| Granate | 60 | scoppiano sul gruppo, volano ad arco |

| Soldati | Punti | A che cosa serve |
|---|---|---|
| Fucile | si parte con questo | equilibrato |
| Lanciafiamme | 30 | brucia tutti i ragni davanti, da vicino |
| Precisione | 35 | pochi colpi pesanti, da lontano |
| Razzi | 55 | lo scoppio colpisce i ragni vicini fra loro |

L'arma dei soldati va a quelli scelti e ai prossimi che addestri, quindi puoi avere squadre miste. Sei potenziamenti, ognuno di tre livelli (15, 30 e 50 punti), rinforzano l'esploratrice (potenza, cadenza, armatura) e la colonia (addestramento, corazza, munizioni). I numeri sono in cima a `js/arsenale.js`, i punti di ogni ragno in `js/specie.js`.

### Le due strade

Ogni arma dell'esploratrice, e tre difese quando arrivano al livello 3, hanno due strade che cambiano il modo di combattere. Aprirne una costa un'**ambra dei Primi** e 40 punti (per un'arma) o 120 cristalli (per una difesa). Fra le strade già aperte di un'arma si passa gratis; una difesa smontata restituisce la sua ambra.

| | Prima strada | Seconda strada |
|---|---|---|
| Raggio | Rimbalzo: il colpo salta su un secondo ragno | Sovraccarico: un colpo su cinque scoppia |
| Ventaglio | Spinta: scaglia via i ragni | Canna lunga: arriva tre volte più lontano |
| Lancia | Catena: la scossa passa a due vicini | Arpione: inchioda chi colpisce |
| Granate | Incendiarie: resta un fuoco che non brucia te | Gelate: rallentano tutto il gruppo |
| Torretta | Raffica: più in fretta, più da vicino | Cecchino: colpi pesanti da lontano, sul più forte |
| Mortaio | Incendiario: resta un fuoco | Grappolo: il colpo si apre in altri quattro |
| Pilone | Gelo profondo: i ragni quasi si fermano | Scariche: colpisce tre ragni alla volta |

L'ambra sta nelle caverne: una con ognuno dei cinque oggetti dei Primi, una in ogni cassa di Varga. La portano anche i Titani. Non serve per finire la storia. I numeri sono in cima a `js/strade.js`.

## I ragni

| Specie | Che cosa fa | Come affrontarla |
|---|---|---|
| Straziatore | attacca con le falci e ti salta addosso | quando si accuccia, spostati di lato |
| Corrosivo | quando muore scoppia e lascia per 8 secondi una pozza di acido | abbattilo da lontano |
| Covatrice | resta a distanza e ogni 5 secondi genera 3 piccoli, fino a 6 vivi insieme | eliminala per prima |
| Piccolo | debole ma veloce | basta un colpo |
| Colosso | lento e corazzato, esce dal nido ogni tre ondate | concentra il fuoco di tutta la squadra |
| Titano | enorme, esce dal nido ogni cinque ondate dalla decima | raggio orbitale, mortai e tutta la squadra insieme |
| Brinato | veloce, ogni suo colpo ti gela (Nivalis) | tienilo lontano e torna vicino a un fuoco |
| Tessitrice | lancia ragnatele che rallentano (Nivalis) | spostati di lato quando le lancia |
| Guardiano | salta addosso e fa partire un'onda, il ghiaccio assorbe i colpi (Nivalis) | attiralo vicino a un braciere acceso |
| Matriarca | cala dal soffitto dietro la membrana corallo, ultimo scontro della partita | spara all'occhio quando si apre |

### La Matriarca

Si entra nella sua sala puntando il raggio orbitale della colonia sul pozzo: scende e brucia la grande membrana. La corazza assorbe quasi tutto: conta soltanto l'occhio, che si apre quando urla e quando resta stordita. Ogni colpo in arrivo è annunciato da un segno luminoso a terra, quindi c'è sempre il tempo di spostarsi.

| Fase | Mosse nuove | Come rispondere |
|---|---|---|
| 1 | falci, sputi di acido, urlo | esci dai segni, spara mentre urla |
| 2 | carica, covata di piccoli | spostati di lato all'ultimo momento: contro la parete resta stordita |
| 3 | sale sul soffitto e si lascia cadere | segui l'ombra, poi salta l'onda |

Chi cade riparte dalla membrana e ritrova la Matriarca all'inizio della fase in cui era arrivato. Intanto in superficie esce solo metà dello sciame.

## Installarlo su Windows

1. Nella pagina del repository apri **Releases**, a destra, e scarica `Installa-Xenogenesi-….exe`.
2. Fai doppio clic sul file. Il gioco si installa, mette un'icona sul desktop e si avvia.
3. La prima volta Windows può mostrare «PC protetto da Windows», perché il programma non ha una firma digitale. Scegli **Ulteriori informazioni**, poi **Esegui comunque**.

Funziona senza Internet. **F11** passa a schermo intero e torna indietro. Per toglierlo: Impostazioni, App, App installate.

## Giocare dal browser e installarlo sul telefono

Si gioca sia in verticale sia in orizzontale: basta girare il telefono, con il blocco rotazione spento.

Indirizzo del gioco: https://lorenzoditullio-source.github.io/xenogenesi/

- **Android, e Chrome o Edge su PC**: premi **Installa il gioco** nella prima schermata, oppure usa la voce del menu del browser.
- **iPhone e iPad**: in Safari tocca **Condividi**, poi **Aggiungi alla schermata Home**.

Il gioco installato ha la sua icona, si apre a schermo intero e, dopo la prima apertura, funziona anche senza Internet. Le versioni nuove arrivano da sole.

L'indirizzo è gestito da GitHub Pages: **Settings**, **Pages**, **Deploy from a branch**, ramo `main`, cartella `/ (root)`. Ogni modifica unita a `main` aggiorna il sito.

Per provare i sorgenti basta aprire `index.html` con un doppio clic. Serve Internet, perché la libreria grafica viene caricata dalla rete.

## Aggiungere un ragno

Copia un blocco in `js/specie.js`, dagli un nome nuovo e cambia i numeri. In cima al file è spiegato che cosa significa ogni voce. Il corpo, le zampe e l'animazione vengono costruiti da soli a partire da quel blocco. Per esempio, un ragno che lascia una pozza enorme e genera due piccoli alla volta si ottiene soltanto con `pozza` e `figli`.

Per farlo comparire:

- nella grotta, aggiungi una riga a `LAIR` in `js/cave.js`: specie, posizione e modo di apparire (`terra`, `soffitto` o `agguato`);
- in superficie, aggiungilo a `swarm` in `js/colony.js`, che decide chi esce dal nido a ogni ondata.

## Com'è fatto

| File | Contenuto |
|---|---|
| `js/specie.js` | i numeri di ogni ragno |
| `js/cave.js` | la grotta: esploratrice, telecamera, colpi, comportamento dei ragni |
| `js/queen.js` | lo scontro con la Matriarca: mosse, fasi, segni a terra, morte. I numeri da regolare sono in cima |
| `js/nivalis.js` | il secondo pianeta: canyon, freddo, bracieri, fari, Guardiano, finali |
| `js/avventura.js` | messaggi di Varga, diario |
| `js/sfida.js` | la sfida a ondate dopo la Matriarca |
| `js/musica.js` | la musica, che cresce con il pericolo |
| `js/classifica.js` | il nome di chi gioca, il punteggio e la classifica su questo dispositivo |
| `js/aggiorna.js` | la ricerca della versione nuova e il momento giusto per passarci |
| `js/numeri.js` | il contatore anonimo di chi gioca ogni giorno |
| `js/comune.js` | la classifica di tutti i telefoni, solo per chi sceglie di partecipare |
| `js/filo.js` | il collegamento fra i due telefoni e chi comanda che cosa |
| `js/compagno.js` | in due nelle caverne: l'altra esploratrice, i ragni e la Matriarca condivisi |
| `js/insieme.js` | in due alla colonia: ordini, truppe ed edifici tenuti in pari, energia a chi esplora |
| `js/due.js` | la schermata con il codice, il mondo passato all'ospite, i messaggi |
| `servizio/` | il servizio in rete: classifica di tutti, contatore, stanze per giocare in due |
| `js/voce.js` | i messaggi di Varga come sottotitoli, una frase per volta |
| `js/ritmo.js` | passo lungo dove non c'è pericolo, agguati a chi cammina in pace, cerchio di ritorno dalle grandi caverne |
| `js/schivata.js` | lo scatto che evita i colpi, i ragni che restano scoperti, l'avviso di chi attacca da dietro |
| `js/strade.js` | le due strade di armi e difese, l'ambra, fuochi, scosse e rallentamenti |
| `js/obiettivi.js` | i materiali che legano caverne e colonia, le tappe della storia, la striscia che dice che cosa fare, la freccia nella scena |
| `js/paesaggi.js` | l'arredo delle zone grandi, le casse, i luoghi del deserto |
| `js/arsenale.js` | punti, armi e potenziamenti |
| `js/colony.js` | la superficie: terreno, truppe, ondate, difese |
| `js/edifici.js` | edifici e truppe: costi, livelli, valori e modelli |
| `js/poteri.js`, `js/missioni.js` | gli aiuti dall'orbita e le missioni della colonia |
| `js/tempesta.js`, `js/covi.js` | la sabbia che copre il deserto, i frammenti, i nidi minori da distruggere |
| `js/spedizioni.js` | le mete lontane, l'ordine da dare, i reperti e le loro due schermate |
| `js/pannello.js` | i pulsanti con le foto, la posa, la scheda di un edificio, la guida |
| `js/vite.js` | le barre di vita sopra chi è ferito |
| `js/foto.js`, `foto/`, `strumenti/` | le foto degli oggetti, le vedute delle mete e lo studio che le scatta con i modelli del gioco |
| `js/creatures.js` | corpo, animazione, morte e pozze dei ragni |
| `js/hero.js`, `js/units.js` | corpo e animazione dell'esploratrice e delle truppe |
| `js/rig.js` | la base dell'animazione: passo agganciato al terreno, ginocchia, molle |
| `js/gfx.js`, `js/shapes.js`, `js/audio.js` | materiali, luci, particelle, forme e suoni |
| `js/ui.js`, `js/main.js` | comandi, messaggi, ciclo del gioco |
| `js/stanze.js` | le zone laterali della grotta, gli oggetti da trovare e il rampino |
| `js/impostazioni.js` | pausa, volume, visuale, pulsanti e livelli di difficoltà |
| `js/storia.js` | la storia prima della partita: testi e inquadrature |
| `js/titoli.js` | i titoli di coda: scorrimento, scene, melodia. I nomi stanno in `index.html`, dentro `#rullo` |
| `js/mappa.js` | la mappa piccola e quella aperta, con i segni e la legenda |
| `js/salva.js` | il salvataggio della partita e la schermata per riprenderla |
| `js/caduta.js` | che cosa succede quando la colonia cade: il ricordo dell'ultima ondata, il consiglio, la ripartenza |
| `js/guida.js` | la guida delle caverne: i sei passi e i disegni |
| `js/avvio.js` | se la grafica o la connessione falliscono all'avvio, riprova da solo e poi lo dice |
| `manifest.json`, `sw.js`, `js/installa.js`, `icone/` | l'installazione dal browser e la copia per giocare senza rete |
| `pc/` | il programma per Windows: finestra, installatore, icona e la sua prova |

Non ci sono modelli, suoni o immagini scaricati: forme, superfici e rumori sono generati dal codice, e le foto dei pulsanti e le vedute delle spedizioni sono scattate ai modelli stessi con `npm run foto`.

## Prove automatiche

Le prove aprono il gioco vero in un browser, lo fanno avanzare e controllano che tutto funzioni: comandi, nascite, pozze, ondate, epoche, telefono. Una prova gioca una partita intera, dal pozzo alla vittoria.

```
npm install
npx playwright install chromium
npm test
```

Per lanciarne una parte sola basta un pezzo del nome: `SOLO="Matriarca" npm test`.

GitHub le esegue da solo a ogni proposta di modifica.

## Preparare una nuova versione per Windows

Cambia il numero in `version` dentro `package.json` e unisci la modifica a `main`. Una macchina Windows di GitHub costruisce l'installatore, lo installa, prova il gioco, lo disinstalla e, se tutto funziona, lo aggiunge a **Releases**.

Per provare il programma dai sorgenti: `npm install`, poi nella cartella `pc` `npm install` e `npm start`.

## Crediti e licenza

La grafica usa [Three.js](https://threejs.org), distribuito con licenza MIT. Il carattere è Saira, con licenza Open Font. Il programma per Windows usa [Electron](https://www.electronjs.org), con licenza MIT. Nomi e creature sono originali.

La licenza del gioco non è ancora stata scelta: finché manca, chi guarda il codice non ha il permesso di riutilizzarlo.
