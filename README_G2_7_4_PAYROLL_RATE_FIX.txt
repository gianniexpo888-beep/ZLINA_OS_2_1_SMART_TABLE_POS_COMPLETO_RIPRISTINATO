G2.7.4 / OP2.5-OP4 PAYROLL RATE FIX

Fix reale applicato:
- Payroll non usa più il valore fisso 10€/h quando esiste un contratto modificato.
- Legge prima zlina_operator_contracts_v25.
- Sincronizza anche marina_worker_accounts_v209.
- Payroll OP4 e CEO360 leggono contractHoursMonthly + hourlyRate.
- Preset aggiornato a modello approvato: 184h/mese × 8,70€/h = 1600,80€.

Test atteso:
Gianni 192h riconosciute × 8,70€/h = 1670,40€
Contratto 184h × 8,70€/h = 1600,80€
Saldo ore +8h.

Se vedi ancora 1920€, stai caricando una vecchia copia o cache del file.
