#!/bin/bash
echo "================================================"
echo " DPDP Nexus v4.0 — Starting All Services"
echo "================================================"
echo ""

# Start backend in background
echo "[1/2] Starting Backend Engine (port 8000)..."
python3 backend/server.py &
BACKEND_PID=$!
echo "       Backend PID: $BACKEND_PID"

# Give backend 2 seconds
sleep 2

echo "[2/2] Starting Frontend (port 3000)..."
echo ""
echo "  Application will be available at:"
echo "  ► http://localhost:3000"
echo "  ► Backend API: http://localhost:8000/api/v1/health"
echo "  ► Sign in: meera.raghavan@anvayaretail.in / NexusAdmin2026!"
echo ""

# Run frontend (this blocks until Ctrl+C)
npm run dev

# On exit, kill backend
kill $BACKEND_PID 2>/dev/null
echo ""
echo "All services stopped."
