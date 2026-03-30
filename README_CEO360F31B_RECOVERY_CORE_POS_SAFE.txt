CEO360F.3.1B - Recovery Core POS SAFE

Base: CEO360F.3.1 Recovery Funzioni SAFE

Fix:
- Protezione renderComanda da errore null.style
- Guard DOM SAFE per elementi mancanti
- Riduzione polling /api/snapshot e /api/commands
- Cooldown automatico se 192.168.1.44:8080 non risponde
- Core POS non riscritto, solo protezioni SAFE

Verifica:
1. Apri zlina_ready_centrale_pos.html
2. Turni Operai non deve bloccarsi su renderComanda
3. Apri CEO360
4. Console senza errore null.style
