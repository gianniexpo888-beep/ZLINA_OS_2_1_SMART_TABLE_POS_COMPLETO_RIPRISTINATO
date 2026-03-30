CEO360G.2 FIX REALE — Delivery Live Rider 360 integrato

Aggiunto dentro ceo360_control_center.html:
- Delivery 360 reale al posto del placeholder
- Rider Manager interno privato
- KPI Rider / Pronti / In consegna / Consegnati / Delivery €
- Assegnazione rider manuale e auto
- Presa in carico / Naviga Google Maps / Consegnato
- Storico Customer360 delivery in localStorage
- Nessuna modifica al core POS vendita

Verifica:
1. Apri ceo360_control_center.html
2. Clicca Delivery
3. Devi vedere Delivery 360 — Rider 360 Live, non più Placeholder
4. Usa + Nuovo Delivery, Auto assegna pronti, Presa in carico, Naviga, Consegnato
5. In console: typeof openDelivery360 deve risultare "function"
