@echo off
REM start.bat
REM Startup script for OllamaManager (Windows)

echo Starting OllamaManager...

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if virtual environment exists
if exist "venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
)

REM Install dependencies if requirements.txt exists
if exist "requirements.txt" (
    echo Installing dependencies...
    pip install -r requirements.txt
)

REM Create necessary directories
if not exist "data\ollama" mkdir data\ollama
if not exist "data\logs" mkdir data\logs
if not exist "data\cache" mkdir data\cache
if not exist "data\gui" mkdir data\gui

REM Set environment variables
set FLASK_ENV=development
set FLASK_DEBUG=True

REM Start the application
echo Starting Flask application...
python run.py

pause
