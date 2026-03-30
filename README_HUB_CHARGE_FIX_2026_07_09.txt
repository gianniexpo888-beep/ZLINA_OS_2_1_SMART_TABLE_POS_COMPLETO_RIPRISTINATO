ZLINA HUB CHARGE 1.0 - FIX 2026-07-09

Problemi risolti:
1) SyntaxError in ceo360_control_center.html causato da codice Hub Charge inserito dentro la funzione di stampa Payroll.
2) Campi input del pannello Hub Charge che potevano perdere focus o non mantenere i valori durante il timer live.
3) Rendering timer/energia/incasso reso stabile senza sovrascrivere i campi mentre l'utente scrive.

Modifica principale:
- ceo360_control_center.html ripulito dalla porzione rotta dentro ceoG22BPrintPayroll.
- Aggiunto script finale zlina-hub-final-input-safe-fix che gestisce Hub Charge in modo robusto.

Uso:
- Aprire START_CEO360.bat oppure ceo360_control_center.html.
- Entrare in HUB CHARGE.
- Selezionare un box, inserire cliente/riferimento, orari, modalità e avviare ricarica.
