CEO360 G2.7 DELIVERY LIVE REALE - NO DEMO

Intervento SAFE su base G2.4 Bank Ore Recovery Engine.

Cosa è stato aggiunto:
- Modulo CEO360 G2.7 Delivery LIVE REALE.
- Sostituzione pannello Delivery live CEO con dati reali da marina_delivery_orders_v1.
- Nessun ordine live generato dal modulo G2.7.
- KPI reali: ordini, pronti, in consegna, consegnati, incasso consegnato.
- Azioni reali: assegna rider, naviga, consegnato, elimina.
- Chiusura consegna aggiorna Customer360/storico cliente locale.
- Rider letti da marina_delivery_riders_v1.

Flusso previsto:
POS/KDS -> Delivery reale -> Rider -> Consegnato -> Customer360 -> CEO Dashboard.

Nota SAFE:
Il core POS non è stato riscritto. La patch è isolata a fine file HTML.
