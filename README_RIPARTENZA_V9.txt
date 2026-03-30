POS Marina PRO v9 - RIPARTENZA STABILE

Questa versione torna alla base v9, senza server locale v10/v11.
Quindi NON genera schermata 404.

Come avviare:
1) Estrai tutto lo ZIP in una cartella.
2) Avvia START_POS_CENTRALE_KIOSK.bat per il POS centrale.
3) Avvia START_DRK_KIOSK.bat per il monitor DRK.

Dati:
- Il file marina-pos-dati-permanenti-2026-01-08.json è incluso nello ZIP.
- Apri Magazzino > Importa dati e seleziona quel file per ripristinare i dati.
- Poi puoi usare Archivio permanente per collegare un JSON e salvare automaticamente tramite Chrome/Edge.

Nota importante:
Questa versione usa localStorage + esporta/importa + archivio permanente browser.
Non usa server/database, quindi è più stabile della v10/v11 ma richiede il collegamento del file archivio permanente se vuoi il salvataggio automatico su file.

Aggiornamento immagini v9:
- Aggiunto pannello "Immagini menu" nel Magazzino centrale.
- Caricamento/rimozione immagini per categorie POS e prodotti/SKU.
- I bottoni POS mantengono la stessa dimensione: immagine come sfondo adattato.
- Dati immagini salvati in localStorage/export/import v9 con chiavi marina_inventory_*.
- Nessun server locale v10/v11 incluso.


PRO v9.4: fix definitivo bottone Bericht fisso. Il pulsante Bericht usa immagine incorporata e non blocca più il rendering delle categorie. Layout invariato.
