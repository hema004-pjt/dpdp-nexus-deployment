@echo off
rem ============================================================
rem   DPDP Nexus — Production Application Launcher (Windows)
rem ============================================================

setlocal enabledelayedexpansion
set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%"

set "HOST=127.0.0.1"
set "PORT=8000"
set "PYTHONPATH=."
set "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1"

echo.
echo ============================================================
echo   DPDP NEXUS - Professional Compliance Platform Launcher
echo ============================================================
echo   Project Directory: %PROJECT_ROOT%
echo   Backend Target:    http://127.0.0.1:8000
echo   Frontend Target:   http://localhost:3000
echo ============================================================
echo.

rem 1. Check Python installation
where python >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Python is not found in PATH. Please install Python 3.10+ and retry.
  pause
  exit /b 1
)

rem 2. Check Node / npm installation
where npm.cmd >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js / npm is not found in PATH. Please install Node.js 18+ and retry.
  pause
  exit /b 1
)

rem 3. Start Python Backend (if not already running)
netstat -ano | findstr :8000 | findstr LISTENING >nul 2>nul
if %errorlevel% equ 0 (
  echo [1/2] Backend is already running on http://127.0.0.1:8000 (PID active).
) else (
  echo [1/2] Starting DPDP Nexus Python Backend on http://127.0.0.1:8000 ...
  start "DPDP-Nexus-Backend" cmd /k "set HOST=127.0.0.1&&set PORT=8000&&set PYTHONPATH=.&&python backend\server.py"
  timeout /t 2 >nul
)

rem 4. Start Next.js Frontend (if not already running)
netstat -ano | findstr :3000 | findstr LISTENING >nul 2>nul
if %errorlevel% equ 0 (
  echo [2/2] Frontend is already running on http://localhost:3000 (PID active).
) else (
  echo [2/2] Starting DPDP Nexus Frontend on http://localhost:3000 ...
  if exist ".next" (
    start "DPDP-Nexus-Frontend" cmd /k "npm.cmd start"
  ) else (
    echo       Building production bundle before initial launch...
    call npm.cmd run build
    start "DPDP-Nexus-Frontend" cmd /k "npm.cmd start"
  )
  timeout /t 3 >nul
)

echo.
echo ============================================================
echo   DPDP Nexus is active and accessible:
echo     - Frontend Dashboard: http://localhost:3000
echo     - Backend Engine:     http://127.0.0.1:8000
echo     - API Health Check:   http://127.0.0.1:8000/health
echo ============================================================
echo.

rem 5. Open browser
start "" "http://localhost:3000"
echo Launched default browser to: http://localhost:3000
exit /b 0
