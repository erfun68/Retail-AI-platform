@echo off
cd /d "%~dp0"
start "Retail AI Demo" http://127.0.0.1:8787
node server\src\server.mjs
pause
