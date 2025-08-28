#!/bin/bash
# start.sh
# Startup script for OllamaManager

echo "Starting OllamaManager..."

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed or not in PATH"
    exit 1
fi

# Check if virtual environment exists
if [ -d "venv" ]; then
    echo "Activating virtual environment..."
    source venv/bin/activate
fi

# Install dependencies if requirements.txt exists
if [ -f "requirements.txt" ]; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

# Create necessary directories
mkdir -p data/ollama data/logs data/cache data/gui

# Set environment variables
export FLASK_ENV=development
export FLASK_DEBUG=True

# Start the application
echo "Starting Flask application..."
python run.py
