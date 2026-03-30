@echo off
setlocal
cd /d "%~dp0"
title ZLINA CORE SERVER
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0zlina_core_server.ps1" -Port 8080
if errorlevel 1 (
  echo.
  echo ZLINA CORE non e stato avviato.
  echo Controlla che la porta 8080 non sia gia occupata.
  pause
)
endlocal
