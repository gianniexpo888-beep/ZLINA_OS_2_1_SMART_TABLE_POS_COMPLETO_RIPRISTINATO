MARINA POS v18.2 - QR MANAGER LIVE FIX

Correzioni:
- QR più grande e nitido.
- QR corto: non contiene più tutto il report nel link.
- Manager Mobile non resta più su schermata scura: legge i dati da /api/latest.
- START_MANAGER_SERVER.bat ora avvia manager_server.py con API locale.
- Il POS invia snapshot live al server quando premi Bericht > Manager Mobile > Aggiorna QR.

Uso corretto:
1) Avvia START_MANAGER_SERVER.bat.
2) Apri il POS dal PC/POS usando:
   http://localhost:8080/zlina_ready_centrale_pos.html
3) Vai in Bericht > Manager Mobile.
4) Premi Aggiorna QR.
5) Scansiona dal telefono sulla stessa Wi-Fi.

Nota:
Se apri il POS direttamente come file://, puoi comunque inserire l’IP del POS e premere Aggiorna QR, ma è molto meglio aprire il POS tramite http://localhost:8080/ perché telefono e POS condividono lo stesso server locale.
