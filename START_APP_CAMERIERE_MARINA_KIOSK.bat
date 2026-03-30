@echo off
setlocal
set "BASE=%~dp0"
set "TARGET=%BASE%marina_app_cameriere.html"
set "TARGET=%TARGET:\=/%"
start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --kiosk "file:///%TARGET%" --edge-kiosk-type=fullscreen --no-first-run --disable-features=msEdgeSidebarV2
endlocal
