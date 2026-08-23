@echo off
cd /d "%~dp0"
node --test server\tests\*.test.mjs
pause
