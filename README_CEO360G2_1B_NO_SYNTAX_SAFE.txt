CEO360G.2.1B - NO SYNTAX SAFE

Correzione della G2.1:
- il precedente script era stato inserito nel primo </body> trovato dentro una stringa JS
- questa versione usa rfind('</body>') e riparte dalla base pulita
- niente SyntaxError alla riga 2786

Verifica:
1. Apri POS
2. Console: nessun SyntaxError nuovo
3. Apri CEO360 > Delivery
4. Deve sparire il placeholder e comparire Delivery Live Rider 360 — CEO360G.2.1B
