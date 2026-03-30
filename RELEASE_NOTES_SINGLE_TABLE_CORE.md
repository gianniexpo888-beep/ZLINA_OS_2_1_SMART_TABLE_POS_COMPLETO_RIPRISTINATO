# ZLINA OS 2.1 — SINGLE TABLE CORE

Base stabile:
`ZLINA_OS_2_1_STABLE_SALA_POS_BRIDGE.zip`

## Un solo tavolo in tutto ZLINA

Fonte dati condivisa:
`marina_sala_orders_v1`

La stessa memoria viene utilizzata da:
- POS
- Sala Aurich
- KDC
- Cameriere
- Manager
- CEO360

## Risultato

- Sala Aurich mostra automaticamente tavoli liberi, occupati e in conto.
- Sala Aurich mostra l'importo reale registrato dal POS.
- Dopo l'invio di una fase, il tavolo resta occupato.
- Tornando in Sala Aurich, lo stato e l'importo vengono aggiornati automaticamente.
- Il pulsante Libero elimina l'ordine condiviso del tavolo.
- Il pulsante Conto imposta lo stato condiviso `conto`.
- Cliccando un tavolo si apre lo stesso tavolo nel POS.
- La vecchia overlay Marina/Vista Mare è resa invisibile e non utilizzabile.

## Non modificato

- Catalogo
- Categorie
- Prodotti
- Logica delle fasi
- KDC
- Hub Charge
- CEO360
- Server Core
