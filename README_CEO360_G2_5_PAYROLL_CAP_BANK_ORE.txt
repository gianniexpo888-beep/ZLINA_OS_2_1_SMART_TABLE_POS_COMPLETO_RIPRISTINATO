ZLINA POS ECOSYSTEM — CEO360G.2.5 PAYROLL CAP + BANK ORE

Fix reale applicato:
- Payroll NON paga più automaticamente tutte le ore riconosciute.
- Ore pagabili = min(ore riconosciute, massimale contratto).
- Bank Ore = max(0, ore riconosciute - massimale contratto).
- Paga base = ore pagabili × paga oraria contratto.

Esempio Luigi:
- Ore riconosciute: 192h
- Contratto/massimale: 184h
- Paga oraria: 8,70 €
- Paga base: 184h × 8,70 € = 1600,80 €
- Bank Ore: +8h
- Valore extra: 69,60 € NON pagato automaticamente

Aggiornati:
- ceo360_control_center.html
- copie script check CEO360D/E
- export CSV payroll
- tabella Payroll
- KPI Payroll LIVE DATA

Nota:
Il CEO360 è pannello interno/esterno. Questa logica è stata applicata al monitor CEO360 presente nello zip.
