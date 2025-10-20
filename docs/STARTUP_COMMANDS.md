# 🏨 Hotel Management System - Startup Commands

## Backend Server Commands

### Option 1: Using Java directly (Recommended)
```powershell
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend"
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar
```

### Option 2: Using the provided batch file (Windows)
```cmd
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management"
start-hotel-system.bat
```

### Option 3: Using PowerShell script
```powershell
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management"
.\start-hotel-system.ps1
```

---

## Frontend Access

Once the backend is running, open your browser and navigate to:
```
file:///c:/Users/THIS%20PC/Downloads/hotel-management-complete/hotel-management/frontend/index.html
```

Or simply open the `index.html` file directly from File Explorer.

---

## Default Login Credentials

### Administrator
- **Username:** `admin`
- **Password:** `admin123`
- **Access:** Full system access

### Manager
- **Username:** `manager`
- **Password:** `manager123`
- **Access:** Dashboard, Rooms, Guests, Reservations, Billing, Reports

### Receptionist
- **Username:** `reception`
- **Password:** `reception123`
- **Access:** Dashboard, Rooms, Guests, Reservations, Billing

---

## Server Information

- **Backend URL:** `http://localhost:8080`
- **API Base URL:** `http://localhost:8080/api`
- **Database:** H2 in-memory database (auto-initialized)
- **Port:** 8080

---

## Stopping the Server

To stop the backend server:
1. Go to the terminal/command prompt where it's running
2. Press `Ctrl + C`

---

## Troubleshooting

### Port Already in Use
If you see "Port 8080 is already in use", either:
1. Stop the existing process on port 8080
2. Find and kill the process:
   ```powershell
   netstat -ano | findstr :8080
   taskkill /PID <PID_NUMBER> /F
   ```

### Java Not Found
Make sure Java is installed and added to PATH:
```powershell
java -version
```
Should show: Java 23.0.2 or compatible version

---

## Quick Start (Copy & Paste)

```powershell
# Navigate to backend directory and start server
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend" ; java -jar target/hotel-management-0.0.1-SNAPSHOT.jar
```

Then open `frontend/index.html` in your browser and login with the credentials above.

---

## System Status Check

After starting, you should see:
```
Started HotelManagementApplication in X.XXX seconds
Tomcat started on port(s): 8080 (http)
```

The system is ready when you see these messages! ✅

---

**Note:** The backend server must be running for the frontend to work properly. Always start the backend first!
