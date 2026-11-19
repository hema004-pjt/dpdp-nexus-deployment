@echo off
title DPDP Nexus Frontend Web Portal
set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
if exist "%TARGET_DIR%\DPDP-Nexus-Phase3\package.json" (
    set "TARGET_DIR=%TARGET_DIR%\DPDP-Nexus-Phase3"
)
cd /d "%TARGET_DIR%"
set "PATH=C:\Program Files\nodejs;C:\Users\Hema B\AppData\Local\Programs\Python\Python313;C:\Users\Hema B\AppData\Local\Programs\Python\Python313\Scripts;%PATH%"
echo Starting Next.js Web Portal on port 3000...
npm.cmd run dev -- -p 3000
pause
