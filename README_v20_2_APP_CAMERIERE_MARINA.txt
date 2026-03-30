MARINA APP CAMERIERE - INTEGRAZIONE v20.2

Base: pos_marina_v20_2_TURNI_ORE_MENSILI
File aggiunto: marina_app_cameriere.html
Avvio: START_APP_CAMERIERE_MARINA_KIOSK.bat oppure START_APP_CAMERIERE_MARINA.bat

Logica:
- App Cameriere separata dal POS core.
- Usa gli stessi storage del POS: zlina_tables, zlina_kds, zlina_payments.
- Menu sincronizzato da marina_inventory_products_v1 quando disponibile.
- Fallback menu Marina incluso nel file, generato dall'inventario v13.4.
- Invio comande a KDC su zlina_kds e kdc_orders_v142 con segnale realtime zlina_kds_signal/BroadcastChannel.
- Nessun dato live automatico: non sporca i tavoli reali.

Regola: il POS core non è stato modificato.
