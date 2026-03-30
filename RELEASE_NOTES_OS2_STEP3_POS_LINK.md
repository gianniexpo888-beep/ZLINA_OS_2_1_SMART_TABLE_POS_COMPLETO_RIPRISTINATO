# ZLINA OS 2.0 — STEP 3 POS LINK

## Stato
Development build.

## Cosa è cambiato
- Collegato il POS reale al Data Bus OS 2.0.
- Quando viene confermato un incasso POS, il sistema crea eventi `SALE` nel Data Bus.
- Product Identity scala la scorta usando gli eventi reali POS.
- Il simulatore CEO360 resta disponibile solo per test.

## File modificati
- `all_scripts.js`
- `ceo360_control_center.html`

## Cosa NON è stato modificato
- Scarico magazzino POS esistente.
- KDC.
- DRK.
- App cameriere.
- Inventario core.

## Test richiesto
1. Aprire `START_CEO360.bat` e andare su **Data Bus**.
2. Annotare eventi e scorta Matjes in Product Identity.
3. Aprire POS.
4. Vendere un prodotto riconosciuto, ad esempio Matjes / Backfisch / Nuggets.
5. Tornare su CEO360 → Data Bus.
6. Verificare che compaia evento `SALE` con sorgente `POS LINK STEP 3`.
7. Verificare Product Identity: la scorta del prodotto deve scendere.

## Problemi noti
- Il collegamento dipende dal nome del prodotto nel POS. Se un prodotto ha nome diverso da quello della Product Identity, può non essere riconosciuto. In quel caso si aggiunge una regola di mappatura.
- Non modifica ancora le ricette multi-ingrediente; scala il prodotto principale venduto. Le ricette componenti arrivano nello STEP 4.

## Prossimo step
STEP 4 — Recipe Engine: una vendita scala tutti gli ingredienti collegati.
