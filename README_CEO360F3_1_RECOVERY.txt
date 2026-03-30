
CEO360F.3.1 - Recovery Funzioni SAFE

Base: CEO360F.3 Suggerimenti Sostituzione Operatori

Fix applicati:
- Protezione globale window.toast()
- Sostituzione chiamate toast(...) con window.toast(...)
- Esposizione globale window.renderGlobalAbsenceCalendar()
- Fallback SAFE se il calendario assenze globale non è ancora pronto
- Patch non invasiva: core POS non modificato
- Customer360, POS, KDC, Delivery non toccati

Da verificare:
1. Apri CEO360: console pulita
2. Dashboard/Personale/Payroll/Ferie/Audit/KPI aprono senza errori
3. Customer360 continua a funzionare
4. Pulsanti Apri Operator / Payroll / Ferie non generano errore toast
5. Il cambio filtro/mese ferie non genera errore renderGlobalAbsenceCalendar
