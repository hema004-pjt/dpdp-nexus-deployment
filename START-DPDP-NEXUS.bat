@echo off
rem ------------------------------------------------------------
rem DPDP Nexus – Production / Development Launcher (Windows)
rem ------------------------------------------------------------

set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%"

set "HOST=127.0.0.1"
set "PORT=8000"
set "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1"

echo ============================================================
echo   Starting DPDP Nexus - India Privacy Intelligence Engine
echo ============================================================

rem ---- Start backend -----------------------------------------
start "DPDP-Nexus-Backend" cmd /k "set HOST=127.0.0.1&&set PORT=8000&&python backend\server.py"
echo [1/2] Backend started at http://localhost:8000

rem ---- Start frontend ----------------------------------------
start "DPDP-Nexus-Frontend" cmd /k "npm.cmd start"
echo [2/2] Frontend started at http://localhost:3000

timeout /t 3 >nul
start "" "http://localhost:3000"
echo Application is opening in your browser: http://localhost:3000
exit /b 0
