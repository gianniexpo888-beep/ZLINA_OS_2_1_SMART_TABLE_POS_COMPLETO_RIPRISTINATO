@echo off
setlocal
cd /d "%~dp0"
echo.
echo ==========================================
echo  MARINA POS - MANAGER MOBILE SERVER LIVE
echo ==========================================
echo.
echo 1) Lascia aperta questa finestra.
echo 2) Apri il POS da questo indirizzo sul PC/POS:
echo    http://localhost:8080/zlina_ready_centrale_pos.html
echo.
echo 3) Dal telefono scansiona il QR o usa:
echo    http://IP-DEL-POS:8080/manager_mobile_bericht.html
echo.
echo Per chiudere: CTRL+C
echo.
python manager_server.py
if errorlevel 1 py manager_server.py
pause
endlocal
