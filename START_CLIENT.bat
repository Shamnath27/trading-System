@echo off
title AITAMS - React Client (Port 5173)
color 0B
echo ========================================
echo   AITAMS - React Frontend
echo   http://localhost:5173
echo ========================================
echo.
cd /d "%~dp0client"
if not exist node_modules (
    echo Installing client dependencies...
    npm install
)
echo Starting React dev server on port 5173...
npm run dev
pause
