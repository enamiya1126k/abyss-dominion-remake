@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if not exist "src\GmCityPreview653.js" goto :missing
if not exist "fixed-tunnel-domain.txt" goto :domain
set "GM_DOMAIN="
set /p "GM_DOMAIN="<"fixed-tunnel-domain.txt"
if /i not "%GM_DOMAIN%"=="stumble-mountain-lego.ngrok-free.dev" goto :domain
set "CHAPTER_THREE_GM_CITY_ROOT=%~dp0.."
if exist "%CHAPTER_THREE_GM_CITY_ROOT%\src\chapterThree\CityStandalone653.js" goto :start
set /p "CHAPTER_THREE_GM_CITY_ROOT=Enter full path to chapter3-city-redesign checkout: "
if not exist "%CHAPTER_THREE_GM_CITY_ROOT%\src\chapterThree\CityStandalone653.js" goto :missing
:start
set "CHAPTER_THREE_GM_CITY_PREVIEW=1"
echo GM city preview: https://stumble-mountain-lego.ngrok-free.dev/gm-city-preview/
call 06_START_GM_ONLINE.bat
exit /b %ERRORLEVEL%
:missing
echo Install the Build653 development files first.
pause
exit /b 1
:domain
echo The existing fixed ngrok domain must be configured. No domain settings were changed.
pause
exit /b 1
