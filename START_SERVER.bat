@echo off
title AITAMS - Express Server (Port 5000)
color 0A
echo ========================================
echo   AITAMS - Node.js Express Server
echo   http://localhost:5000
echo ========================================
echo.
cd /d "%~dp0server"
if not exist node_modules (
    echo Installing server dependencies...
    npm install
)
echo Starting server on port 5000...
npm run dev
pause
