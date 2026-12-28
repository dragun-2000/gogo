@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua co Node.js. Tai tai https://nodejs.org ^^(ban LTS^^) roi chay lai. & pause & exit /b 1)
node cong-cu\dung.mjs
if errorlevel 1 (pause & exit /b 1)
start "" "..\game.html"
