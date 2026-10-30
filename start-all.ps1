# PrecisionAuto Care - Full Stack PowerShell Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Starting PrecisionAuto Care Microservices & Frontend" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

$root = $PSScriptRoot

# 1. Eureka Server
Write-Host "[1/8] Starting Eureka Discovery Server (Port 8761)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\eureka-server-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\eureka-server" -WindowStyle Normal
Start-Sleep -Seconds 8

# 2. Auth Service
Write-Host "[2/8] Starting Auth Service (Port 8081)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\auth-service-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\auth-service" -WindowStyle Normal

# 3. Booking Service
Write-Host "[3/8] Starting Booking Service (Port 8082)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\booking-service-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\booking-service" -WindowStyle Normal

# 4. Record Service
Write-Host "[4/8] Starting Record Service (Port 8083)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\record-service-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\record-service" -WindowStyle Normal

# 5. Billing Service
Write-Host "[5/8] Starting Billing Service (Port 8084)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\billing-service-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\billing-service" -WindowStyle Normal

# 6. Payment Service
Write-Host "[6/8] Starting Payment Service (Port 8085)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\payment-service-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\payment-service" -WindowStyle Normal
Start-Sleep -Seconds 6

# 7. API Gateway
Write-Host "[7/8] Starting API Gateway (Port 8080)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target\api-gateway-1.0.0-SNAPSHOT.jar" -WorkingDirectory "$root\backend\api-gateway" -WindowStyle Normal
Start-Sleep -Seconds 4

# 8. Frontend
Write-Host "[8/8] Starting Frontend Web App (Port 3000)..." -ForegroundColor Green
Start-Process -FilePath "cmd.exe" -ArgumentList "/k npm run dev" -WorkingDirectory "$root\frontend" -WindowStyle Normal

Write-Host "===================================================" -ForegroundColor Green
Write-Host "All services launched!" -ForegroundColor Green
Write-Host "  Eureka Registry: http://localhost:8761" -ForegroundColor Cyan
Write-Host "  API Gateway:     http://localhost:8080" -ForegroundColor Cyan
Write-Host "  Frontend App:    http://localhost:3000" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Green
