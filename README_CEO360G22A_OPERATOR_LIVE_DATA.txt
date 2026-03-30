CEO360G.2.2A — Operator LIVE DATA

Base:
CEO360G.2 FIX REALE Delivery Rider360 funzionante.

Aggiunto:
- patch live su ceo360_control_center.html
- lettura operatori da più chiavi localStorage
- lettura turni da più chiavi localStorage
- lettura ferie/assenze da più chiavi localStorage
- aggiornamento Data Bus: zlina_ceo360_databus_v1
- debug: zlina_ceo360_g22a_debug
- nessuna modifica al core POS

Cosa verificare:
1. Apri ceo360_control_center.html
2. Vai su Personale
3. Se esistono turni reali in localStorage, Ore mese non resta 0
4. Vai su Payroll
5. Ore riconosciute e Compenso maturato si aggiornano
6. Se i dati non esistono, resta SNAPSHOT SAFE senza crash

Console opzionale:
localStorage.getItem('zlina_ceo360_g22a_debug')
