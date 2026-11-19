@echo off
title DPDP Nexus Backend Engine
set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
if exist "%TARGET_DIR%\DPDP-Nexus-Phase3\backend\server.py" (
    set "TARGET_DIR=%TARGET_DIR%\DPDP-Nexus-Phase3"
)
cd /d "%TARGET_DIR%"
set "PATH=C:\Program Files\nodejs;C:\Users\Hema B\AppData\Local\Programs\Python\Python313;C:\Users\Hema B\AppData\Local\Programs\Python\Python313\Scripts;%PATH%"
set HOST=127.0.0.1
set PORT=8000
echo Starting DPDP Nexus AI Assessment Engine on port 8000...
python backend\server.py
pause
pause
