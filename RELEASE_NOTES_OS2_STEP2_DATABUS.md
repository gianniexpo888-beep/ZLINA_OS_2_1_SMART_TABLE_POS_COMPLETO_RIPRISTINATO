# ZLINA OS 2.0 — STEP 2 DATA BUS

## Aggiunto
- Nuova sezione CEO360: **Data Bus**.
- Event Stream LIVE locale via `localStorage`.
- Motore `window.ZLINA_DATA_BUS` con eventi vendita.
- Scorte vive per Product Identity.
- KPI Data Bus: eventi, vendite oggi, valore vendite, food cost, margine, LAB collegati.
- Pulsante demo su ogni scheda prodotto: **Registra vendita demo**.
- Simulazione ordine misto e Matjes.
- Export JSON del Data Bus.

## Regola tecnica
Ogni vendita diventa un evento unico:
POS → DATA BUS → Product Identity → LAB → Magazzino → CEO360.

## Core POS
Core POS non modificato.
