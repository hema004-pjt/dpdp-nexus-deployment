@echo off
echo ================================================
echo  DPDP Nexus v4.0 — Starting All Services
echo ================================================
echo.
echo [1/2] Starting Backend Engine (port 8000)...
start "DPDP Nexus Backend" cmd /k "python backend\server.py"

echo [2/2] Waiting 2 seconds for backend to initialize...
timeout /t 2 /nobreak >nul

echo Starting Frontend (port 3000)...
echo.
echo  Application will be available at:
echo  ► http://localhost:3000
echo  ► Backend API: http://localhost:8000/api/v1/health
echo  ► Sign in: meera.raghavan@anvayaretail.in / NexusAdmin2026!
echo.
npm run dev
