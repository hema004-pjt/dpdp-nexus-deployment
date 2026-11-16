@echo off
title Stop DPDP Nexus Services
echo Terminating running DPDP Nexus Node and Python processes on ports 3000 and 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do taskkill /F /PID %%a 2>nul
echo All DPDP Nexus services stopped.
timeout /t 2 /nobreak >nul
