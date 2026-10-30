@echo off
title PrecisionAuto Care - Backend Services
cd /d "%~dp0backend"
echo ===================================================
echo Starting PrecisionAuto Care Microservices Ecosystem
echo ===================================================

echo [1/7] Launching Eureka Discovery Server (Port 8761)...
start "Eureka Server" /D "%~dp0backend\eureka-server" cmd /k java -jar target\eureka-server-1.0.0-SNAPSHOT.jar

ping 127.0.0.1 -n 9 >nul

echo [2/7] Launching Auth Service (Port 8081)...
start "Auth Service" /D "%~dp0backend\auth-service" cmd /k java -jar target\auth-service-1.0.0-SNAPSHOT.jar

echo [3/7] Launching Booking Service (Port 8082)...
start "Booking Service" /D "%~dp0backend\booking-service" cmd /k java -jar target\booking-service-1.0.0-SNAPSHOT.jar

echo [4/7] Launching Record Service (Port 8083)...
start "Record Service" /D "%~dp0backend\record-service" cmd /k java -jar target\record-service-1.0.0-SNAPSHOT.jar

echo [5/7] Launching Billing Service (Port 8084)...
start "Billing Service" /D "%~dp0backend\billing-service" cmd /k java -jar target\billing-service-1.0.0-SNAPSHOT.jar

echo [6/7] Launching Payment Service (Port 8085)...
start "Payment Service" /D "%~dp0backend\payment-service" cmd /k java -jar target\payment-service-1.0.0-SNAPSHOT.jar

ping 127.0.0.1 -n 7 >nul

echo [7/7] Launching API Gateway (Port 8080)...
start "API Gateway" /D "%~dp0backend\api-gateway" cmd /k java -jar target\api-gateway-1.0.0-SNAPSHOT.jar

echo.
echo ===================================================
echo All backend microservices have been launched!
echo Eureka Registry: http://localhost:8761
echo API Gateway:     http://localhost:8080
echo ===================================================
