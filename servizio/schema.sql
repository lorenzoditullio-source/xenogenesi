-- Una riga per telefono, nome e tipo di classifica. chi è l'impronta della chiave del telefono: la chiave vera non viene conservata
CREATE TABLE IF NOT EXISTS punteggi (tipo TEXT NOT NULL, chi TEXT NOT NULL, nome TEXT NOT NULL, punti INTEGER NOT NULL, esito TEXT NOT NULL, liv TEXT NOT NULL, quando INTEGER NOT NULL, PRIMARY KEY (tipo, chi, nome)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ordine ON punteggi (tipo, punti DESC, quando);
