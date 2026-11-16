@echo off
title DPDP Nexus Frontend Web Portal
cd /d "%~dp0"
echo Starting Next.js Web Portal on port 3000...
npm.cmd run start -- -H 0.0.0.0 -p 3000
pause
