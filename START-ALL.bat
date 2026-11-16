@echo off
title DPDP NEXUS - Enterprise Privacy Intelligence Platform
cls
echo =====================================================================
echo           DPDP NEXUS - AI PRIVACY INTELLIGENCE PLATFORM
echo          Digital Personal Data Protection Act, 2023 (India)
echo =====================================================================
echo.
echo [1/3] Starting DPDP Nexus AI Compliance Engine Backend (Port 8000)...
start "DPDP Nexus Backend (8000)" cmd /k "cd /d "%~dp0" && python backend\server.py"

echo [2/3] Waiting for backend to initialize...
timeout /t 3 /nobreak >nul

echo [3/3] Starting Next.js Enterprise Web Portal (Port 3000)...
start "DPDP Nexus Frontend (3000)" cmd /k "cd /d "%~dp0" && npm run start -- -H 0.0.0.0 -p 3000"

echo.
echo =====================================================================
echo DPDP NEXUS SERVICES RUNNING:
echo   - Web Portal:   http://localhost:3000/
echo   - Live Engine:  http://localhost:8000/health
echo   - Local Network: http://192.168.31.106:3000/
echo   - Android APK:  http://localhost:3000/download/
echo =====================================================================
echo Opening DPDP Nexus in default browser...
start http://localhost:3000/nexus/dashboard
pause
