@echo off
echo Starting Hotel Management System Backend with IPv4 preference...
echo.

cd /d "%~dp0backend"

REM Force Java to use IPv4
java -Djava.net.preferIPv4Stack=true -jar target/hotel-management-0.0.1-SNAPSHOT.jar

pause
