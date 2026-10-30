@echo off
title PrecisionAuto Care - Full Stack Launcher
echo ===================================================
echo Starting PrecisionAuto Care Full Stack Platform
echo ===================================================
call "%~dp0start-backend.bat"
ping 127.0.0.1 -n 6 >nul
start "Frontend" /D "%~dp0frontend" cmd /k npm run dev
echo.
echo ===================================================
echo Frontend will be accessible at: http://localhost:3000
echo ===================================================
