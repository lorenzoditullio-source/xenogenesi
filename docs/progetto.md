# Xenogenesi: progetto (approvato in chat il 25/12/2026)

**Intento.** Un gioco 3D da browser che fonde la crescita per epoche di Civilization, la base e le battaglie in tempo reale di StarCraft e l'esplorazione a sblocchi di Metroid.

**Circolo di gioco.** Esplori le caverne, trovi una reliquia, la colonia avanza di epoca (militare, scientifica o simbiosi), conquisti territorio, raggiungi caverne nuove.

**Due visuali.** Sotto terra: terza persona, salto e sparo. In superficie: dall'alto, con costruzione e squadre. Si passa dall'una all'altra con un tasto.

**Prima versione.** Una mappa, 3 epoche, 3 reliquie, un guardiano finale, partite di 20-30 minuti. PC come piattaforma principale. Low-poly, nomi e creature originali.

**Fuori dalla prima versione.** Multigiocatore, più mappe, più fazioni giocabili, salvataggi in rete.

**Approcci considerati.** (1) Mondo unico con due visuali: scelto, tiene insieme i tre giochi. (2) Strategia con missioni sotterranee separate: più semplice ma slegato. (3) Avventura con colonia ridotta a menu: perde StarCraft.

**Scelte tecniche mie.** Three.js, pagina web senza installazione, geometrie generate da codice.

**Deciso il 25/12/2026.** La colonia continua a vivere mentre esplori, con un avviso quando viene attaccata. Grafica più ricca e creature spaventose: tono da orrore spaziale, buio, agguati, suoni.

**Aggiunto il 25/12/2026.** Animazioni rifatte da zero: corpo articolato, piedi e zampe agganciati al terreno, inerzia. Cinque specie di ragni, fra cui la Covatrice, che ogni 5 secondi genera piccoli, e il Corrosivo, che morendo lascia una pozza di acido. Le tre vie della seconda epoca hanno un effetto: truppe più resistenti, estrazione più rapida, meno ragni all'attacco.

**Aggiunto il 25/12/2026.** Scontro finale con la Matriarca in tre fasi. Regole: ogni colpo si annuncia a terra prima di arrivare, si ferisce solo l'occhio, chi cade riparte dalla membrana e dall'inizio della fase. Morta la Matriarca lo sciame si spegne e compare il riepilogo della partita.

**Aggiunto il 26/12/2026.** Programma per Windows con installatore: lo stesso gioco in una finestra propria, con icona e schermo intero, senza bisogno di Internet. Usa Electron, che contiene lo stesso motore grafico di Chrome, così le due versioni restano identiche e si mantiene un solo codice. Si installa per l'utente corrente, senza permessi di amministratore. Fuori da questa versione: aggiornamenti automatici, firma digitale, Mac e Linux.

**Aggiunto il 26/12/2026.** Introduzione alla storia: una colonia senza carburante per tornare, lo sciame risvegliato dalle estrazioni, un pozzo scavato da altri, una reliquia di chi per sopravvivere aveva imparato a cambiare, cioè la xenogenesi. Quattro pagine brevi, da saltare quando si vuole, solo all'apertura del gioco e non a ogni nuova partita.

**Aggiunto il 26/12/2026.** Costruire si capisce da solo: guida in tre passi, anteprima con la zona difesa, punto consigliato, pulsanti che dicono a che cosa servono e quanti cristalli mancano. Il clic semplice sul terreno muove la squadra, come il tocco sul telefono; il clic destro continua a funzionare.

**Aggiunto il 26/12/2026.** Installazione dal browser su Android, iPhone e PC, con icona, schermo intero, uso senza rete e aggiornamenti automatici. Evita gli store, che chiedono costi e revisioni.

**Aggiunto il 26/12/2026.** Arsenale a punti: quattro armi per l'esploratrice, quattro per i soldati, sei potenziamenti di tre livelli. I punti vengono dai ragni abbattuti, il doppio nelle caverne per premiare chi esplora; i piccoli partoriti da una Covatrice non ne danno, così non conviene aspettare. Cristalli e punti restano separati: i primi costruiscono, i secondi migliorano.

**Aggiunto il 26/12/2026.** Storia e secondo pianeta. I Primi, per sopravvivere al gelo del loro mondo, hanno cambiato corpo e sono diventati lo sciame; la Matriarca sorvegliava il portale per tornare. Varga lo ha attraversato e aspetta accanto al Cuore, la macchina della trasformazione. Nivalis usa la stessa scena e lo stesso motore delle caverne: `mondo` dice quali misure valgono, i due scenari sono gruppi che si accendono e si spengono. La regola nuova è il freddo, che spinge a muoversi da un fuoco all'altro; il Guardiano la riprende, perché il calore è l'unico modo per ferirlo. Finali: la nave riparte, oppure i Primi tornano com'erano.

**Aggiunto il 26/12/2026.** La colonia cresce. Prima c'erano tre cose da comprare e, passata la decima ondata, nessuna scelta da fare: i cristalli si accumulavano. Ora ogni edificio ha tre livelli e il Nucleo decide quante difese si possono avere, così conviene migliorare e non soltanto aggiungere. Quattro edifici nuovi, due truppe, tre poteri a ricarica, dodici missioni che insegnano una cosa alla volta. In cambio lo sciame cresce davvero, con un Titano ogni cinque ondate. Chi esplora non viene punito: sotto terra la crescita si ferma e la caserma rimpiazza i caduti. Ogni pulsante mostra la foto dell'oggetto, scattata ai modelli del gioco, perché si riconosce prima di un nome.

**Aggiunto il 26/12/2026.** L'esplorazione in superficie. Il deserto si vedeva tutto dal primo minuto, quindi non c'era niente da scoprire. Ora lo copre una tempesta che si dirada passandoci, e dentro ci sono frammenti, giacimenti e tre covi: finché vivono mandano ragni da altre direzioni, distrutti rimpiccioliscono le ondate. Così uscire dalla base conviene, ma chiede una squadra vera. Per questo le truppe vicine al Nucleo ora lo difendono da sole: attaccati da più lati non si può comandare tutto a mano. Oltre la tempesta ci sono sei spedizioni. La squadra parte con la capsula, manca davvero alla difesa e all'arrivo chiede una sola scelta: cristalli sicuri, oppure un reperto permanente pagato con un rischio dichiarato prima. Il prezzo è sempre scritto sul pulsante, perché una scelta al buio sembra un'ingiustizia.

**Aggiunto il 26/12/2026.** Se la colonia cade si riparte dall'ondata persa. Prima le ondate ricominciavano dalla prima: chi era arrivato alla dodicesima doveva rifare dieci minuti già vinti. Torna indietro soltanto la superficie, perché perdere un oggetto trovato nelle caverne per colpa di un attacco sembrerebbe un'ingiustizia. Il momento da cui si riparte deve essere buono: una colonia già in rovina porterebbe a perdere di nuovo, quindi in quel caso si torna un po' più indietro. L'aiuto cresce a ogni caduta di fila e i punti guadagnati restano, così nessuno rimane bloccato; chi ha già molti cristalli non riceve niente, perché il suo problema è non averli spesi. Per questo la schermata dice che cosa è mancato, con la foto dell'oggetto.

**Aggiunto il 26/12/2026.** Una guida per i primi passi nelle caverne. Prima all'inizio compariva un elenco con tutti i comandi insieme, e chi camminava avanti senza sparare cadeva dopo cinque secondi. Ora c'è un comando alla volta, che si completa facendolo e non leggendo: nessun passo scade e nessuno trattiene chi è già più avanti. Provandola con un principiante simulato è venuto fuori che ci si fermava non al lago ma davanti alla reliquia: per prenderla bisogna saltare sull'altare e non lo diceva nessuno. Prima della reliquia l'ultima cella non si perde, perché soccombere mentre si impara a saltare insegna solo a smettere.

**Aggiunto il 27/12/2026.** La freccia su Nivalis e i sigilli sul muro. Provando il gioco, chi arrivava davanti al muro di ghiaccio non sapeva che cosa fare: la striscia diceva «Accendi i tre fari dei Primi», ma nulla spiegava che cosa fossero, dove stessero e che cosa c'entrassero con il muro. Ora il legame si vede prima di leggerlo: sul muro ci sono tre cristalli uguali a quelli dei fari, e quando un faro si accende un raggio raggiunge il suo. La freccia porta al faro spento più vicino, la striscia li conta e davanti al muro un messaggio dice che cosa manca, ogni volta che ci si torna. La stessa freccia accompagna per tutto il pianeta, anche nello scontro con il Guardiano, dove indica il braciere a cui attirarlo.

**Aggiunto il 27/12/2026.** Titoli di coda. Dopo la scelta finale i nomi di chi ha fatto il gioco salgono sopra le scene di Nivalis e della colonia, con una melodia lenta. Si saltano con un pulsante, ma non con un tocco qualunque: chi sta ancora premendo Avanti non deve perderli. Nel riepilogo i pulsanti stanno subito sotto il testo: sul telefono finivano sotto il bordo, e battuta la Matriarca si poteva credere che il gioco fosse finito. Quello in evidenza è continuare, perché una partita nuova cancella quella in corso.

**Aggiunto il 27/12/2026.** Comandi, barre e mappa rifatti. Ogni pulsante ha un disegno e un nome breve; i disegni stanno in `index.html` come simboli e si richiamano con `ico(nome)`. Vita, freddo e colonia sono tre barre con un simbolo e un colore ciascuna: la vita ha una casella per cella, quelle perse lampeggiano, con un terzo o meno diventa rossa. Sotto terra la mappa segue l'esploratrice da vicino invece di mostrare tutta la grotta in piccolo: si vedono la forma delle sale, l'acido con le colonne, i passaggi chiusi, i ragni svegli e il cono dello sguardo. Il traguardo ha un cerchio corallo e, se è lontano, sta sul bordo con una punta. Chi aspetta in agguato non compare. Toccandola si apre grande, con il significato dei segni.
