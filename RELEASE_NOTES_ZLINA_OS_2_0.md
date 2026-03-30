# ZLINA OS 2.0 — Moduli indipendenti

Base: ZIP stabile ZLINA_BUILD_HUB_CHARGE_FIX_OK_2026_07_09.

Aggiunto:
- ZLINA_OS_2_0_LAUNCHER.html
- sala_aurich_os2.html
- START_ZLINA_OS_2_0.bat
- START_SALA_AURICH_OS2.bat

Principio:
- POS centrale non modificato.
- Sala Aurich è un modulo indipendente.
- Comunicazione predisposta tramite localStorage DataBus:
  `zlina_os2_databus_events`
- Tavoli salvati in:
  `zlina_os2_sala_aurich_tables`

Funzioni Sala:
- 64 posti.
- Stati tavolo.
- Smart ID, QR, NFC, Hub Ready.
- Salvataggio.
- Reset.
- Export JSON.
- Apertura POS separata.
