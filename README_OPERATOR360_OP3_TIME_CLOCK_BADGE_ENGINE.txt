OP3 — TIME CLOCK & BADGE ENGINE

Base: OP2.5 Contract & Salary Engine.

Aggiunto modulo isolato Operator 360:
- pannello OP3 Time Clock dentro Turni Operai
- input per scanner QR / codice operatore OP-000001
- Scan automatico: fuori turno -> entrata, in pausa -> rientro, in turno -> uscita
- pulsanti manuali Pausa / Rientro / Uscita
- correzione Manager con data, ora, azione e motivo
- stato live operatore: In turno / Pausa / Fuori turno
- generazione card operatore con QR e ID OP
- stampa card operatore
- log salvato in localStorage zlina_operator_timeclock_punches_v1

Regola logica:
Turno programmato = previsione
QR timbratura = realtà
Manager = correzione finale

Non toccato:
- Home
- categorie
- prodotti
- KDC
- Delivery
- Customer 360
