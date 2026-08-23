@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local.ps1"
set "server_exit=%ERRORLEVEL%"
echo.
if not "%server_exit%"=="0" echo ERROR: The local server stopped because of a problem.
echo This window can now be closed, or press a key to exit.
pause
exit /b %server_exit%
