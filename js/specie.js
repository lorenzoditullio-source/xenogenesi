// Le specie dello sciame. Qui si cambiano i numeri del gioco: ogni blocco è un ragno.
//
// vita       colpi dell'esploratrice per ucciderlo (in superficie resiste 1,8 volte tanto)
// velocita   metri al secondo                      vista     a che distanza ti nota
// danno      celle di energia tolte                morso     danno alle truppe e alla colonia
// scala      grandezza                             premio    energia che lascia quando muore (1 = una cella)
// punti      per l'arsenale, il doppio se cade nelle caverne
// affondo    metri che guadagna slanciandosi mentre colpisce     doppio: probabilità di un secondo colpo di fila
// balzo      true se ti salta addosso              distanza  se c'è, resta lontano invece di attaccare
// figli      dopo: secondi prima di partorire, quanti: piccoli ogni volta, massimo: vivi insieme
// pozza      acido lasciato alla morte: raggio in metri, durata in secondi
// gelo       quanto freddo ti mette addosso (1 = del tutto congelata)    tela: ragnatela lanciata, ogni quanti secondi, velocita, lento: secondi in cui rallenta
// corazza    parte del danno che passa finché il ghiaccio non si scioglie
// forma      zampe 6 o 8; armi: falci, palpi o nessuna; testa: teschio, ragno o regina (un grande occhio con le palpebre); addome: coda, acido, uova, corazza, liscio
// colori     pelle, piastra, osso, luce (occhi e sacche), bordo (alone), crepe (vene accese)

const SPECIE = {
  straziatore: {
    nome: 'Straziatore', vita: 5, velocita: 4.3, vista: 9, danno: 1, morso: 1.2, affondo: 1.6, doppio: .4, scala: 1.05, punti: 2, premio: 1, balzo: true,
    forma: { zampe: 6, armi: 'falci', testa: 'teschio', addome: 'coda', spessore: 1 },
    colori: { pelle: 0x4a3040, piastra: 0x241a28, osso: 0xb8a47e, luce: 0xff2a10, bordo: 0x1c6a78, crepe: 0x8c0a05 }
  },
  corrosivo: {
    nome: 'Corrosivo', vita: 4, velocita: 3.7, vista: 9.5, danno: 1, morso: 1, affondo: 1.3, scala: 1, punti: 2, premio: 1, balzo: true,
    pozza: { raggio: 2.1, durata: 8 }, avviso: 'Corrosivo: quando muore lascia una pozza di acido. Abbattilo da lontano.',
    forma: { zampe: 8, armi: 'palpi', testa: 'ragno', addome: 'acido', spessore: .85 },
    colori: { pelle: 0x3a4422, piastra: 0x1b2212, osso: 0xb9b48a, luce: 0xb4f01c, bordo: 0x4f8a12, crepe: 0x1c3a02 }
  },
  covatrice: {
    nome: 'Covatrice', vita: 10, velocita: 2.6, vista: 12, danno: 1, morso: 1.5, scala: 1.3, punti: 4, premio: 1, distanza: 7.5,
    figli: { specie: 'piccolo', dopo: 5, quanti: 3, massimo: 6 }, avviso: 'Covatrice: ogni cinque secondi genera altri piccoli. Eliminala per prima.',
    forma: { zampe: 8, armi: 'palpi', testa: 'ragno', addome: 'uova', spessore: 1.25 },
    colori: { pelle: 0x5a3f52, piastra: 0x2a1a2a, osso: 0xc9b79a, luce: 0xff7a24, bordo: 0x7a4a8c, crepe: 0x6a1c05 }
  },
  piccolo: {
    nome: 'Piccolo', vita: 1, velocita: 5.4, vista: 16, danno: .5, morso: .4, scala: .42, punti: 1, premio: .25, balzo: true, leggero: true,
    forma: { zampe: 6, armi: '', testa: 'ragno', addome: 'liscio', spessore: 1.1 },
    colori: { pelle: 0x7a4a34, piastra: 0x3a2220, osso: 0xd8c8a0, luce: 0xff8a30, bordo: 0xc2603a, crepe: 0x8c2a05 }
  },
  colosso: {
    nome: 'Colosso', vita: 32, velocita: 2.1, vista: 14, danno: 2, morso: 7, affondo: 2.4, scala: 2.1, punti: 8, premio: 2,
    forma: { zampe: 8, armi: 'falci', testa: 'teschio', addome: 'corazza', spessore: 1.45 },
    colori: { pelle: 0x3a2a30, piastra: 0x17131a, osso: 0x8f7c60, luce: 0xff4a10, bordo: 0x8a3018, crepe: 0xff4a08 }
  },
  titano: {
    nome: 'Titano', vita: 95, velocita: 1.9, vista: 16, danno: 2, morso: 9, scala: 3.1, punti: 25, premio: 2, avviso: 'Titano: lento, enorme, quasi indistruttibile. Usa il raggio orbitale e concentra il fuoco.',
    forma: { zampe: 8, armi: 'falci', testa: 'teschio', addome: 'corazza', spessore: 1.5, corona: true },
    colori: { pelle: 0x221a2c, piastra: 0x0c0a12, osso: 0xcfc3a4, luce: 0xd63cff, bordo: 0x7a2cb8, crepe: 0xb01cff }
  },
  brinato: {
    nome: 'Brinato', vita: 7, velocita: 4.7, vista: 15, danno: 1, morso: 1.2, affondo: 1.7, doppio: .5, scala: 1.08, punti: 3, premio: 1, balzo: true, gelo: .28,
    avviso: 'Brinato: ogni suo colpo ti gela. Dopo uno scontro torna vicino a un fuoco.',
    forma: { zampe: 6, armi: 'falci', testa: 'teschio', addome: 'coda', spessore: 1 },
    colori: { pelle: 0x5c7c96, piastra: 0x263c50, osso: 0xd6ecf6, luce: 0x4fd8ff, bordo: 0x6fc8ff, crepe: 0x0a4a78 }
  },
  tessitrice: {
    nome: 'Tessitrice', vita: 7, velocita: 3, vista: 21, danno: 1, morso: 1, scala: 1.15, punti: 4, premio: 1, distanza: 10, tela: { ogni: 3, velocita: 13, lento: 2.6 },
    avviso: 'Tessitrice: le sue ragnatele rallentano. Spostati di lato quando le lancia.',
    forma: { zampe: 8, armi: 'palpi', testa: 'ragno', addome: 'uova', spessore: .8 },
    colori: { pelle: 0x7a6c9c, piastra: 0x322c50, osso: 0xe6e0f4, luce: 0xb48cff, bordo: 0x9a86ff, crepe: 0x2c1470 }
  },
  guardiano: {
    nome: 'Guardiano', vita: 260, velocita: 2.9, vista: 90, danno: 2, morso: 9, scala: 2.9, punti: 30, premio: 2, corazza: .15,
    forma: { zampe: 8, armi: 'falci', testa: 'teschio', addome: 'corazza', spessore: 1.4, corona: true },
    colori: { pelle: 0x4a6a88, piastra: 0x1c3044, osso: 0xe2f4ff, luce: 0x7fe8ff, bordo: 0x9fe0ff, crepe: 0x1478b8 }
  },
  matriarca: {
    nome: 'Matriarca', vita: 480, velocita: 3.2, vista: 60, danno: 2, morso: 10, scala: 3.1, punti: 0, premio: 0, figli: { specie: 'piccolo', dopo: 1e9, quanti: 3, massimo: 6 },   // partorisce dopo l'urlo: vedi js/queen.js
    forma: { zampe: 8, armi: 'falci', testa: 'regina', addome: 'uova', spessore: 1.15, corona: true },
    colori: { pelle: 0x4a2632, piastra: 0x1f1220, osso: 0xc4b088, luce: 0xff2a10, bordo: 0xb02a1c, crepe: 0xc01c05 }
  }
};
