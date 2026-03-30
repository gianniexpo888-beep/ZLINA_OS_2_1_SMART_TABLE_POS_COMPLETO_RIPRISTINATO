MARINA POS v18.4 - MANAGER MOBILE STABILE VERIFICATO

Cosa è stato completato:
- Manager Mobile legge dati reali dal server locale /api/latest.
- Il POS pubblica automaticamente snapshot live ogni pochi secondi.
- Il telefono non dipende dal localStorage del telefono.
- QR/link punta a /manager sul server locale.
- Modalità READ ONLY sempre sicura.
- Modalità CONTROL con PIN invia comandi KDC al server.
- Il POS legge la coda comandi dal server e aggiorna zlina_kds.
- Server locale mantiene snapshot e coda comandi JSON.

Avvio corretto:
1. Avvia START_MANAGER_SERVER.bat e lascialo aperto.
2. Apri il POS da: http://localhost:8080/zlina_ready_centrale_pos.html
3. In Bericht apri Manager Mobile e scansiona il QR.
4. Dal telefono apri: http://IP-DEL-POS:8080/manager

Nota:
Se apri il POS con doppio click file://, il telefono può leggere solo se il POS riesce a inviare snapshot al server usando l'IP impostato. Il modo più stabile è aprire il POS da localhost:8080.
