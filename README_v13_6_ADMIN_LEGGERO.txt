POS Marina v13.6 - Admin leggero

Base: v13.5 funzionante con scarico magazzino confermato.

Aggiunto SOLO pannello Admin dentro MAG📦:
- modifica nome prodotto
- modifica nome POS/menu collegato
- modifica categoria magazzino e categoria POS
- modifica prezzo, costo, giacenza, scorta minima, unità
- attiva/nascondi prodotto
- nuovo prodotto
- duplica prodotto
- elimina prodotto
- modifica nome categoria gestionale

Non modificato:
- flusso vendita POS
- scarico automatico magazzino
- import/export dati
- KDC / ZMC / DRK
- layout Vectron principale

Uso:
1) Apri START_HOME_KIOSK.bat oppure START_POS_CENTRALE_KIOSK.bat
2) Entra in MAG📦
3) Premi Admin
4) Modifica il prodotto e premi Salva
5) Usa Esporta dati per creare backup JSON

Nota:
Il check "aggiorna anche il nome/prezzo visibile nel POS" serve solo per prodotti già collegati al menu. La base resta localStorage + JSON come v9 stabile.
