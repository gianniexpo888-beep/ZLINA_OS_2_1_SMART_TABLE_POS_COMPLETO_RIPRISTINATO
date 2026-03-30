POS Marina v13.9 - Fix comande tavolo + DRK/KDC/ZMC

Correzioni:
- Se selezioni un tavolo e premi Bar, la comanda viene inviata al tavolo e il carrello si svuota subito.
- Il tavolo resta occupato con ordine salvato fino all'incasso.
- Riaprendo il tavolo ritrovi l'ordine.
- Se l'ordine è già stato inviato e premi Bar, entra in modalità incasso; Conferma incasso svuota/libera il tavolo.
- Le comande tavolo ora vengono inviate a zlina_kds / zlina_tables con numero tavolo reale, quindi DRK/KDC/ZMC le vedono come T08, T09 ecc.
- Se aggiungi nuove righe a un tavolo già mandato, vengono inviate solo le nuove righe.

Base: v13.8 SALA RISTORANTE funzionante.
