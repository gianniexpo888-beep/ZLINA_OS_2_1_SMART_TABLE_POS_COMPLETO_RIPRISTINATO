# ZLINA OS 2.0 STABLE — Shared Core

## Obiettivo
Un cervello principale e 8 moduli indipendenti, senza perdita della memoria durante il passaggio tra moduli.

## Soluzione
- Server locale Python su `127.0.0.1:8080`.
- Shell unica con 8 iframe persistenti.
- Ogni modulo viene caricato una sola volta e resta vivo anche quando viene nascosto.
- LocalStorage condiviso tra i moduli.
- DataBus condiviso: `zlina_os2_databus_events`.
- Memoria dell'ultimo modulo aperto.

## Moduli
1. POS
2. Sala Aurich
3. Hub Charge
4. CEO360
5. KDC
6. Cameriere
7. Manager
8. DRK Monitor

## Non modificato
- Motore POS centrale.
- Menu e categorie.
- Prodotti.
- KDC.
- Magazzino.
- Hub Charge operativo esistente.
