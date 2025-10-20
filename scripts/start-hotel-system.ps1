# ============================================
# Grand Luxe Hotel Management System Launcher
# PowerShell Script
# ============================================

# Set console colors
$Host.UI.RawUI.BackgroundColor = "Black"
$Host.UI.RawUI.ForegroundColor = "Green"
Clear-Host

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  Grand Luxe Hotel Management System" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""

# Function to display status messages
function Show-Status {
    param(
        [string]$Step,
        [string]$Message,
        [string]$Status = "INFO"
    )
    
    $color = switch ($Status) {
        "OK" { "Green" }
        "ERROR" { "Red" }
        "INFO" { "Cyan" }
        default { "White" }
    }
    
    Write-Host "[$Step] " -NoNewline -ForegroundColor White
    Write-Host "$Message" -ForegroundColor $color
}

# Check if Java is installed
Show-Status "1/4" "Checking Java installation..." "INFO"
try {
    $javaVersion = java -version 2>&1 | Select-Object -First 1
    Show-Status "OK" "Java is installed: $javaVersion" "OK"
} catch {
    Show-Status "ERROR" "Java is not installed or not in PATH!" "ERROR"
    Write-Host "Please install Java 11 or higher." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if backend JAR exists
Show-Status "2/4" "Checking backend JAR file..." "INFO"
$jarPath = "backend\target\hotel-management-0.0.1-SNAPSHOT.jar"
if (-not (Test-Path $jarPath)) {
    Show-Status "ERROR" "Backend JAR not found!" "ERROR"
    Write-Host "Please build the project first using: mvn clean package" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Show-Status "OK" "Backend JAR found" "OK"

# Check if frontend exists
Show-Status "3/4" "Checking frontend files..." "INFO"
if (-not (Test-Path "frontend\index.html")) {
    Show-Status "ERROR" "Frontend file (frontend\index.html) not found!" "ERROR"
    Read-Host "Press Enter to exit"
    exit 1
}
Show-Status "OK" "Frontend files found" "OK"

Write-Host ""
Show-Status "4/4" "Starting Hotel Management System..." "INFO"
Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  Backend: http://localhost:8080" -ForegroundColor Cyan
Write-Host "  Frontend: Opening in browser..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the backend server" -ForegroundColor Gray
Write-Host ""

# Start backend in a new PowerShell window
$backendScript = @"
Set-Location '$PWD\backend'
Write-Host '========================================' -ForegroundColor Yellow
Write-Host '  Grand Luxe Hotel - Backend Server' -ForegroundColor Yellow
Write-Host '========================================' -ForegroundColor Yellow
Write-Host ''
Write-Host 'Server starting on http://localhost:8080' -ForegroundColor Cyan
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Gray
Write-Host ''
java -jar target\hotel-management-0.0.1-SNAPSHOT.jar
"@

$encodedCommand = [Convert]::ToBase64String([System.Text.Encoding]::Unicode.GetBytes($backendScript))
Start-Process powershell -ArgumentList "-NoExit", "-EncodedCommand", $encodedCommand

# Wait for backend to start
Write-Host "Waiting for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 8

# Open frontend in default browser
Write-Host "Opening frontend in browser..." -ForegroundColor Gray
$indexPath = Join-Path $PWD "frontend\index.html"
Start-Process $indexPath

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  System Started Successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "Backend is running in a separate window" -ForegroundColor White
Write-Host "Frontend is opened in your browser" -ForegroundColor White
Write-Host ""
Write-Host "To stop the system:" -ForegroundColor Yellow
Write-Host "1. Close the backend server window" -ForegroundColor White
Write-Host "2. Close your browser" -ForegroundColor White
Write-Host ""
Write-Host "Login Credentials:" -ForegroundColor Cyan
Write-Host "  Admin:       admin / admin123" -ForegroundColor White
Write-Host "  Manager:     manager / manager123" -ForegroundColor White
Write-Host "  Receptionist: reception / reception123" -ForegroundColor White
Write-Host ""
Write-Host "Thank you for using Grand Luxe Hotel Management System!" -ForegroundColor Green
Write-Host ""

Read-Host "Press Enter to exit this window"
