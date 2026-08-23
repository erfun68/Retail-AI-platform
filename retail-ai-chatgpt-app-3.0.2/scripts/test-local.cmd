@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0test-local.ps1"
set "test_exit=%ERRORLEVEL%"
echo.
if "%test_exit%"=="0" (
  echo SUCCESS: All Retail AI ChatGPT App tests passed.
) else (
  echo ERROR: One or more tests failed. Keep this window open and take a screenshot.
)
echo.
pause
exit /b %test_exit%
