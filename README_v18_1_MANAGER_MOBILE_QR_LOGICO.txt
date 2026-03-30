MARINA POS v18.1 - MANAGER MOBILE QR LOGICO

Cosa cambia:
- Manager Mobile resta dentro Bericht.
- Il pulsante Manager Mobile apre un pannello con QR reale.
- Se il POS è aperto via HTTP, il link usa automaticamente lo stesso host.
- Se il POS è aperto come file://, puoi avviare START_MANAGER_SERVER.bat e inserire l'IP del POS nel campo IP.
- Il QR contiene anche lo snapshot del Bericht del momento, quindi il telefono può vedere il report anche senza condividere il localStorage del POS.

Uso consigliato:
1) Avvia START_MANAGER_SERVER.bat sul PC/POS.
2) Apri Bericht > Manager Mobile.
3) Inserisci IP del POS, esempio 192.168.1.44.
4) Premi Aggiorna QR.
5) Scansiona dal telefono sulla stessa rete Wi-Fi.

Nota tecnica:
Il POS originale usa localStorage locale. Per controllo live multi-device reale serve un server/API condiviso. Questa versione fornisce QR + snapshot manager e mantiene le funzioni già presenti senza tagliare nulla.
