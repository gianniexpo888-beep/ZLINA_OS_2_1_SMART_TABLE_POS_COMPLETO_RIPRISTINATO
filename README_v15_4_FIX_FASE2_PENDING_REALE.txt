v15.4 - Fix reale FASE 2

Corretto il blocco "Nessuna nuova riga da inviare".
Il Go KDC usa pendingLines del tavolo se presenti, altrimenti calcola il delta tra carrello reale e storico tavolo.
Dopo ogni invio crea FASE 1, FASE 2, FASE 3... e mantiene il conto cumulativo sul tavolo.
