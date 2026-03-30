POS Marina v14.2 CUCINA REALE

Patch mirata sulla v14.1 stabile:
- aggiunto bottone "Invia cucina" nel POS
- BAR su tavolo = invia subito comanda a KDC/DRK/ZMC
- ordine scritto in zlina_kds + kdc_orders_v142
- KDC legge anche il canale diretto v14.2
- dopo invio il carrello si svuota
- tavolo resta occupato con ordine salvato
- nuove aggiunte inviano solo le nuove righe
- magazzino scarica solo le righe inviate

Test rapido:
1. Apri START_KDC_KIOSK.bat
2. Apri START_HOME_KIOSK.bat
3. Seleziona SALA -> tavolo
4. Aggiungi prodotti
5. Premi Invia cucina oppure Bar
6. KDC deve mostrare subito il nuovo ordine.
