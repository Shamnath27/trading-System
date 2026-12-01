@echo off
title AITAMS - Python AI Service (Port 8000)
color 0D
echo ========================================
echo   AITAMS - Python AI Service
echo   http://localhost:8000
echo   Docs: http://localhost:8000/docs
echo ========================================
echo.
cd /d "%~dp0ai-service"

if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python dependencies...
pip install -r requirements.txt --quiet

echo.
echo Starting AI service on port 8000...
echo API Docs available at: http://localhost:8000/docs
echo.
uvicorn main:app --reload --port 8000 --host 0.0.0.0
pause
