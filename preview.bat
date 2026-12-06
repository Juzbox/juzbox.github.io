@echo off
cd /d "%~dp0"
if not exist node_modules (echo Installing packages first... & call npm install)
echo.
echo Building the site preview. The first build takes about 30 seconds.
echo Your browser opens automatically at http://localhost:8080/projects/ once it is ready.
echo Leave this window open while you work, close it (or press Ctrl+C) to stop.
echo.
start "" /min cmd /c "timeout /t 35 /nobreak >nul & start http://localhost:8080/projects/"
call npm run preview
pause
