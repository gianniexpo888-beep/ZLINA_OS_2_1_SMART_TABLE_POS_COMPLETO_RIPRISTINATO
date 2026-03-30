@echo off
cd /d "%~dp0"
if exist "START_ZLINA_OS_2_1_CORE.bat" (call "START_ZLINA_OS_2_1_CORE.bat") else (call "START_ZLINA_CORE.bat")
