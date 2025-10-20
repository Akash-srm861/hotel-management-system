@echo off
SETLOCAL EnableDelayedExpansion

REM ============================================
REM Grand Luxe Hotel Management System Launcher
REM ============================================

echo.
echo ========================================
echo   Grand Luxe Hotel Management System
echo ========================================
echo.

REM Color settings (if supported)
color 0A

REM Check if Java is installed
echo [1/4] Checking Java installation...
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Java is not installed or not in PATH!
    echo Please install Java 11 or higher.
    pause
    exit /b 1
)
echo [OK] Java is installed

REM Check if backend JAR exists
echo [2/4] Checking backend JAR file...
if not exist "backend\target\hotel-management-0.0.1-SNAPSHOT.jar" (
    echo [ERROR] Backend JAR not found!
    echo Please build the project first using: mvn clean package
    pause
    exit /b 1
)
echo [OK] Backend JAR found

REM Check if frontend exists
echo [3/4] Checking frontend files...
if not exist "frontend\index.html" (
    echo [ERROR] Frontend file (frontend\index.html) not found!
    pause
    exit /b 1
)
echo [OK] Frontend files found

echo.
echo [4/4] Starting Hotel Management System...
echo.
echo ========================================
echo   Backend: http://localhost:8080
echo   Frontend: Opening in browser...
echo ========================================
echo.
echo Press Ctrl+C to stop the backend server
echo.

REM Start backend in a new window
start "Grand Luxe Hotel - Backend Server" cmd /c "cd backend && java -jar target\hotel-management-0.0.1-SNAPSHOT.jar"

REM Wait a few seconds for backend to start
echo Waiting for backend to initialize...
timeout /t 8 /nobreak >nul

REM Open frontend in default browser
echo Opening frontend in browser...
start "" "frontend\index.html"

echo.
echo ========================================
echo   System Started Successfully!
echo ========================================
echo.
echo Backend is running in a separate window
echo Frontend is opened in your browser
echo.
echo To stop the system:
echo 1. Close the backend server window
echo 2. Close your browser
echo.
echo Thank you for using Grand Luxe Hotel Management System!
echo.

pause
