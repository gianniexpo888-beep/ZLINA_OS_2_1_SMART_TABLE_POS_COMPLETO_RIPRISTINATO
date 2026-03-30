POS Marina v14 DEFINITIVO - Fix KDC/DRK/ZMC tavoli

Base: v13.9 stabile con sala ristorante.

Correzione principale:
- Premendo BAR su un tavolo selezionato la comanda viene inviata SUBITO a KDC/DRK/ZMC.
- L'invio non dipende più dalla vecchia funzione pushOrderToZlinaAll: v14 scrive direttamente in zlina_kds e forza il refresh realtime.
- Il carrello si svuota subito dopo l'invio comanda.
- Il tavolo resta occupato con ordine salvato.
- Riaprendo il tavolo si ritrovano le righe già inviate.
- Se aggiungi nuove righe al tavolo, BAR invia solo le nuove righe.
- Se premi BAR senza nuove righe, apre l'incasso/conto.
- Conferma incasso libera il tavolo.

Debug:
- In console puoi eseguire marinaKDSV14Test() per inviare una comanda test a KDC.
- Log invii in localStorage: marina_kds_delivery_log_v14.

Avvio:
- START_HOME_KIOSK.bat oppure START_POS_CENTRALE_KIOSK.bat
