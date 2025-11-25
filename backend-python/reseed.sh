#!/bin/bash

# Quick script to reseed the database and restart backend

echo "🔄 Reseeding database with fresh data..."
cd backend-python

# Activate virtual environment
source venv/bin/activate 2>/dev/null || python3 -m venv venv && source venv/bin/activate

# Install dependencies if needed
if [ ! -f "venv/bin/python" ]; then
    echo "Installing dependencies..."
    pip install --quiet -r requirements.txt
fi

# Reseed database
python seed_db.py

echo ""
echo "✅ Database reseeded successfully!"
echo ""
echo "To start the backend, run:"
echo "  cd backend-python"
echo "  source venv/bin/activate"
echo "  python app.py"
