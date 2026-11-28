$backendDir = "C:\project -soa\backend"
$logDir = "C:\project -soa\backend\logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }

function Start-ServiceProcess {
    param(
        [string]$Name,
        [string]$SubDir,
        [string]$JarName
    )
    $jarPath = Join-Path "$backendDir\$SubDir\target" $JarName
    $stdout = Join-Path $logDir "$Name.log"
    $stderr = Join-Path $logDir "$Name-error.log"

    Write-Host "Starting $Name from $jarPath..."
    $proc = Start-Process -FilePath "java" -ArgumentList "-jar", "`"$jarPath`"", "--eureka.instance.prefer-ip-address=true", "--eureka.instance.ip-address=127.0.0.1" -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru -NoNewWindow
    Write-Host "$Name started with PID $($proc.Id)"
    return $proc
}

# 1. Start Eureka
$eureka = Start-ServiceProcess -Name "eureka-server" -SubDir "eureka-server" -JarName "eureka-server-1.0.0-SNAPSHOT.jar"
Write-Host "Waiting 12 seconds for Eureka Server to initialize..."
Start-Sleep -Seconds 12

# 2. Start Core Services
$auth = Start-ServiceProcess -Name "auth-service" -SubDir "auth-service" -JarName "auth-service-1.0.0-SNAPSHOT.jar"
$booking = Start-ServiceProcess -Name "booking-service" -SubDir "booking-service" -JarName "booking-service-1.0.0-SNAPSHOT.jar"
$record = Start-ServiceProcess -Name "record-service" -SubDir "record-service" -JarName "record-service-1.0.0-SNAPSHOT.jar"
$billing = Start-ServiceProcess -Name "billing-service" -SubDir "billing-service" -JarName "billing-service-1.0.0-SNAPSHOT.jar"
$payment = Start-ServiceProcess -Name "payment-service" -SubDir "payment-service" -JarName "payment-service-1.0.0-SNAPSHOT.jar"

Write-Host "Waiting 15 seconds for services to register with Eureka..."
Start-Sleep -Seconds 15

# 3. Start API Gateway
$gateway = Start-ServiceProcess -Name "api-gateway" -SubDir "api-gateway" -JarName "api-gateway-1.0.0-SNAPSHOT.jar"
Write-Host "Waiting 10 seconds for API Gateway to initialize..."
Start-Sleep -Seconds 10

Write-Host "All services started!"
Wait-Process -Id $eureka.Id
