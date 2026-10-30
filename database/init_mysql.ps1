# PowerShell Setup Script for Local MySQL Import
Param(
    [string]$MySQLUser = "root",
    [string]$MySQLPassword = ""
)

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "PrecisionAuto Care - Local MySQL Import Utility" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$ScriptPath = Join-Path $PSScriptRoot "schema.sql"

if (-not (Test-Path $ScriptPath)) {
    Write-Error "Could not find schema.sql at $ScriptPath"
    exit 1
}

$MySqlCmd = Get-Command mysql -ErrorAction SilentlyContinue

if (-not $MySqlCmd) {
    Write-Host "[!] 'mysql' command-line client was not found in System PATH." -ForegroundColor Yellow
    Write-Host "    You can run this manually in MySQL Workbench / Command Line:" -ForegroundColor Yellow
    Write-Host "    mysql -u root -p < `"$ScriptPath`"" -ForegroundColor Green
    exit 0
}

Write-Host "[+] Importing database schema into MySQL on localhost:3306..." -ForegroundColor Yellow

if ([string]::IsNullOrEmpty($MySQLPassword)) {
    Get-Content $ScriptPath | & mysql -u $MySQLUser -p
} else {
    Get-Content $ScriptPath | & mysql -u $MySQLUser "-p$MySQLPassword"
}

Write-Host "[+] Database import finished successfully!" -ForegroundColor Green
