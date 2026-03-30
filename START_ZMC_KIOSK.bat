@echo off
setlocal
set "BASE=%~dp0"
set "TARGET=%BASE%zmc_kiosk_home_checked_pos.html"
set "TARGET=%TARGET:\=/%"
start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --kiosk "file:///%TARGET%" --edge-kiosk-type=fullscreen --no-first-run --disable-features=msEdgeSidebarV2
endlocal
