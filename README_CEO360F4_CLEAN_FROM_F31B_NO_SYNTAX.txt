CEO360F.4 - CLEAN FROM F3.1B NO SYNTAX

Base corretta:
pos_marina_SAFE4_CEO360_F3_1B_RECOVERY_CORE_POS_SAFE(4).zip

Fix reale:
- Rimosse le patch script finite dentro document.write()
- Inserita una sola patch SAFE nel vero <head>
- Nessuna sostituzione globale rischiosa su .style
- Nessuna modifica a KDC / ZMC / DRK
- Core POS non riscritto

Perché si rompeva:
Le patch precedenti erano state inserite in tutte le occorrenze di </head>,
anche dentro stringhe JS di stampa/receipt. Questo creava:
SyntaxError: Invalid or unexpected token
linee 2518 / 9081 / 9131 circa.

Verifica:
1. Estrai in nuova cartella
2. Apri zlina_ready_centrale_pos.html
3. Console: non devono più apparire SyntaxError 2518 / 9081 / 9131
4. Se resta errore 192.168.1.44:8080 è solo server remoto/offline
