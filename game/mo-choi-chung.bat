@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto thieu
node cong-cu\dung.mjs --mang
if errorlevel 1 goto het
start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8090"
node may-chu\index.mjs
goto het
:thieu
echo Chua co Node.js. Tai ban LTS tai https://nodejs.org roi chay lai.
:het
pause
