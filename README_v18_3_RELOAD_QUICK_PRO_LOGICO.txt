Marina POS v18.3 - Top Seller QUICK/PRO + Ricarica intelligente

Modifiche applicate con logica ragionata:
- Top Seller resta visibile solo dentro Bericht.
- Aggiunta vista QUICK: graduatoria semplice dei prodotti singoli venduti/usciti in tempo reale.
- Vista PRO mantiene quantità, incasso, trend e categorie.
- Aggiunta vista RICARICA: suggerisce cosa ricaricare in base a uscite reali + stock corrente + minimo magazzino.
- Tutto legge dal journal reale marina_inventory_movements_v1, non da KDC, per evitare doppi conteggi.
- Export CSV adattato alla vista selezionata.

Logica ricarica:
- Usa solo movimenti di vendita/scarico POS reali.
- Confronta uscite del periodo con stock attuale e stock minimo.
- Evidenzia urgente se stock <= minimo.
- Suggerisce quantità da ricaricare quando stock non copre target operativo.
