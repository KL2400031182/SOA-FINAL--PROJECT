@echo off
title PrecisionAuto Care - Stopping All Services
echo ===================================================
echo Stopping all running Java microservices & Node...
echo ===================================================
taskkill /F /IM java.exe 2>nul
taskkill /F /IM javaw.exe 2>nul
taskkill /F /IM node.exe 2>nul
echo All services have been stopped.
