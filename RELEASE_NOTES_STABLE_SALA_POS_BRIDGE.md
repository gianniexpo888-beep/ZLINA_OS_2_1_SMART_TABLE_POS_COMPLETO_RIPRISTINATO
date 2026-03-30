# ZLINA OS 2.1 — STABLE SALA/POS BRIDGE

Base:
`ZLINA_OS_2_1_CORE_EDITION_NO_PYTHON(1)(1).zip`

Modifica chirurgica:

1. Il pulsante SALA nel POS apre solo `Sala Aurich`.
2. La vecchia overlay interna non viene più aperta.
3. Cliccando un tavolo in Sala Aurich:
   - viene salvato come tavolo attivo;
   - il POS carica quel tavolo usando la sua funzione stabile `loadTable()`;
   - la shell torna automaticamente al POS;
   - non viene aperta la vecchia sala.
4. Il POS, il carrello e gli altri moduli restano vivi nella stessa shell.
5. Nessuna modifica a catalogo, categorie, prodotti, KDC, Hub Charge, CEO360 o API.

Test:
- Avvia `START_ZLINA_OS_2_1_CORE.bat`
- Dal POS premi SALA
- In Sala Aurich clicca T01
- Deve tornare al POS mostrando `TAVOLO T01`
- Premendo ancora SALA deve riaprire Sala Aurich, non la vecchia mappa
