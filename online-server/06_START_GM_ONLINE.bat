@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp006_START_GM_ONLINE.ps1"
if errorlevel 1 pause
endlocal
