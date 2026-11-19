@echo off
title DPDP NEXUS - AI Privacy Intelligence & Compliance Platform
cls
echo =====================================================================
echo           DPDP NEXUS - AI PRIVACY INTELLIGENCE PLATFORM
echo          Digital Personal Data Protection Act, 2023 (India)
echo =====================================================================
echo.

set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
if exist "%TARGET_DIR%\DPDP-Nexus-Phase3\app\main.py" (
    set "TARGET_DIR=%TARGET_DIR%\DPDP-Nexus-Phase3"
)

cd /d "%TARGET_DIR%"
set "PATH=C:\Users\Hema B\AppData\Local\Programs\Python\Python313;C:\Users\Hema B\AppData\Local\Programs\Python\Python313\Scripts;%PATH%"

echo [1/2] Starting DPDP Nexus Unified FastAPI Service (Port 8000)...
start "DPDP Nexus Platform (8000)" cmd /k "set HOST=127.0.0.1&& set PORT=8000&& python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo [2/2] Waiting for engine initialization...
ping 127.0.0.1 -n 3 >nul

echo.
echo =====================================================================
echo DPDP NEXUS SERVICES RUNNING:
echo   - Web Portal:   http://localhost:8000/
echo   - Health Check: http://localhost:8000/health
echo   - Swagger Docs: http://localhost:8000/docs
echo   - Downloads:    http://localhost:8000/downloads/
echo =====================================================================
echo Opening DPDP Nexus in default browser...
start http://localhost:8000/
pause
