@echo off
title DPDP Nexus Frontend Web Portal
cd /d "%~dp0"
echo Starting DPDP Nexus Next.js Frontend on port 3000...
npm run start -- -H 0.0.0.0 -p 3000
pause
