Versione v15.2 - Logica tavoli/fasi Zlina reale

Correzioni:
- Entrando in un tavolo già occupato/inviato il carrello resta vuoto.
- Lo storico del tavolo non viene più caricato nel carrello.
- Le nuove righe aggiunte vengono inviate come FASE successiva.
- Dopo Go KDC il carrello viene svuotato, ma il tavolo resta occupato.
- Il conto finale del tavolo rimane cumulativo: FASE 1 + FASE 2 + FASE 3...
- Eventuali righe non ancora inviate vengono salvate come pendingLines, separate dallo storico lines.
- Il tavolo si libera solo con Libera/Incasso, non con Go KDC.
