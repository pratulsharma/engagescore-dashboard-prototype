#!/bin/bash

# Setup script for Python backend

echo "🚀 Setting up EngageScore Python Backend..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✅ Python found: $(python3 --version)"

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Copy .env.example to .env if not exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update .env with your MongoDB connection string"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the backend:"
echo "1. Activate virtual environment: source venv/bin/activate"
echo "2. Make sure MongoDB is running"
echo "3. Seed the database: python seed_db.py"
echo "4. Start the server: python app.py"
echo ""
