#!/bin/bash

# Quick Start Script for EngageScore Dashboard
# This script sets up and starts both backend and frontend

set -e  # Exit on error

echo "🚀 EngageScore Dashboard - Quick Start"
echo "========================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    echo "Please install Python 3.8 or higher"
    exit 1
fi
echo -e "${GREEN}✓ Python found: $(python3 --version)${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 14 or higher"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"

# Check MongoDB
if ! command -v mongod &> /dev/null; then
    echo -e "${YELLOW}⚠️  MongoDB not found locally${NC}"
    echo "You can either:"
    echo "  1. Install MongoDB locally: brew install mongodb-community"
    echo "  2. Use MongoDB Atlas (cloud) - update backend-python/.env with your connection string"
    read -p "Press Enter to continue..."
else
    echo -e "${GREEN}✓ MongoDB found${NC}"
    # Start MongoDB if not running
    if ! pgrep -x mongod > /dev/null; then
        echo "Starting MongoDB..."
        brew services start mongodb-community 2>/dev/null || true
    fi
fi

echo ""
echo "📦 Setting up Backend (Python)..."
cd backend-python

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please review backend-python/.env and update MongoDB URI if needed${NC}"
fi

# Seed database
echo "Seeding database with sample data..."
python seed_db.py

# Start backend in background
echo "Starting Flask backend on port 3001..."
python app.py &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"

cd ..

echo ""
echo "📦 Setting up Frontend (React)..."
cd frontend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing Node dependencies..."
    npm install
fi

echo ""
echo -e "${GREEN}✨ Setup complete!${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎯 Starting EngageScore Dashboard..."
echo ""
echo "Backend API: http://localhost:3001"
echo "Frontend UI: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Start frontend (this will keep running)
npm start

# Cleanup on exit
trap "echo 'Stopping servers...'; kill $BACKEND_PID 2>/dev/null; exit" INT TERM
