# ZLINA OS 2.0 — Product Identity Engine STEP 1

## Cosa è cambiato
- Aggiunto modulo CEO360: Product Identity.
- Creato database prodotti ufficiali in `database/zlina_products_os2.json`.
- Ogni prodotto ha: ID, categoria, LAB, preparazione, servizio, Food Cost, prezzo vendita, margine e standard ricetta.
- Aggiunti filtri per categoria e ricerca.

## File modificati
- `ceo360_control_center.html`

## File nuovi
- `database/zlina_products_os2.json`
- `START_CEO360.bat`
- `RELEASE_NOTES_OS2_STEP1.md`

## Non toccato
- Core POS / KDC / DRK / Cameriere / Inventario originale

## Test
1. Apri `START_CEO360.bat`.
2. Entra in `Product Identity`.
3. Cerca `Matjes`.
4. Filtra `Pizza Groß`.
5. Verifica Food Cost, vendita, margine.
6. Premi `Salva Product DB`.
7. Chiudi e riapri CEO360.
