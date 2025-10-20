# 🏨 Grand Luxe Hotel Management System

A complete full-stack luxury hotel management system with Spring Boot backend, PostgreSQL cloud database, and vanilla JavaScript frontend. Features include personnel management, role-based access control, real-time dashboard, and one-click launch system.

## 🎯 Key Features

### ✨ Core Features
- **🔐 Personnel Management**: Add new users (admin, manager, receptionist) directly from login page
- **👥 Role-Based Access Control**: 
  - **Admin**: Full access - Add/Edit/Delete rooms, manage personnel
  - **Manager**: Read-only - View all data and reports
  - **Receptionist**: Read-only - Guest operations and front desk
- **📊 Real-Time Dashboard**: Live statistics, revenue charts, occupancy tracking
- **🛏️ Room Management**: Complete CRUD with visual status indicators
- **👤 Guest Management**: Check-in/check-out, guest profiles, history tracking
- **📅 Reservation System**: Booking management with calendar view
- **💰 Billing System**: Payment tracking, transaction history
- **🏨 Front Desk Operations**: Service requests, lost & found, key cards
- **☁️ Cloud Database**: Supabase PostgreSQL for persistent storage
- **🚀 One-Click Launch**: Automated batch/PowerShell scripts to start everything

### 💎 UI/UX Highlights
- **Luxury Theme**: Navy & gold gradient design
- **Glass Morphism**: Translucent cards with backdrop blur
- **Smooth Animations**: Fade-ins, slide-ins, shimmer effects
- **Responsive Design**: Mobile-friendly with breakpoints
- **Live Updates**: Real-time data refresh without page reload

## 🚀 Quick Start (One-Click Launch!)

### Prerequisites
- ✅ **Java 24.0.1** - Already installed!
- ✅ **Maven 3.9.8** - Installed locally in `tools/` folder
- ✅ **Supabase PostgreSQL** - Cloud database configured

### Launch the System

**Simply double-click:**
```
scripts\start-hotel-system.bat
```

**Or for PowerShell users:**
```powershell
.\scripts\start-hotel-system.ps1
```

**What happens automatically:**
1. ✅ Checks Java installation
2. ✅ Verifies backend JAR exists
3. ✅ Starts backend server (new window)
4. ✅ Waits 8 seconds for initialization
5. ✅ Opens frontend in your browser

**That's it! System is running!** 🎉

### Alternative: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
java -jar target\hotel-management-0.0.1-SNAPSHOT.jar
```

**Terminal 2 - Frontend:**
```bash
# Just open frontend/index.html in your browser
start frontend\index.html
```

## 🔑 Default Login Credentials

| Username | Password | Role | Access Level |
|----------|----------|------|--------------|
| admin | admin123 | Admin | Full access - Add/Edit/Delete rooms & personnel |
| manager | manager123 | Manager | Read-only - View all data |
| reception | reception123 | Receptionist | Read-only - Guest operations |

## 👤 Adding New Personnel

1. On the login page, click **"Add Personnel"** button
2. Fill in the form:
   - Username (unique, validated in real-time)
   - Password (minimum 6 characters)
   - Full Name
   - Role (Admin/Manager/Receptionist)
   - Email and Phone (optional)
3. Click **"Add Personnel"**
4. New user can login immediately!

All personnel data is saved to Supabase database.

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/login              - User login (database authentication)
GET    /api/auth/validate           - Session validation
```

### Personnel Management
```
GET    /api/users                   - Get all users
GET    /api/users/{id}              - Get user by ID
POST   /api/users                   - Create new user
POST   /api/users/check-username    - Check username availability
PUT    /api/users/{id}              - Update user
DELETE /api/users/{id}              - Delete user
```

### Guests
```
GET    /api/guests                  - Get all guests
GET    /api/guests/{id}             - Get guest by ID
POST   /api/guests                  - Create new guest
PUT    /api/guests/{id}             - Update guest
DELETE /api/guests/{id}             - Delete guest
GET    /api/guests/status/{status}  - Get guests by status
```

### Rooms
```
GET    /api/rooms                   - Get all rooms
GET    /api/rooms/{id}              - Get room by ID
POST   /api/rooms                   - Create new room (Admin only)
PUT    /api/rooms/{id}              - Update room (Admin only)
DELETE /api/rooms/{id}              - Delete room (Admin only)
```

### Reservations
```
GET    /api/reservations                                 - Get all reservations
GET    /api/reservations/{id}                            - Get reservation by ID
POST   /api/reservations                                 - Create new reservation
PUT    /api/reservations/{id}                            - Update reservation
DELETE /api/reservations/{id}                            - Delete reservation
GET    /api/reservations/status/{status}                 - Get by status
GET    /api/reservations/date-range?start={}&end={}      - Get by date range
```

## 🗄️ Database Schema

### Cloud Database: Supabase PostgreSQL

**Tables:**
- `users` - Personnel accounts (username, password, role, email, phone)
- `rooms` - Room inventory (number, type, price, availability, description)
- `guests` - Guest profiles (name, email, phone, room, check-in/out, status)
- `reservations` - Booking records (guest name, room, dates, status, amount)

### Default Data Initialization
On first startup:
- 🗑️ Clears all existing data (rooms, guests, reservations)
- 👥 Creates 3 default users (admin, manager, reception)
- 📊 Database ready for admin to populate

## 🛠️ Technologies Used

### Frontend
- **HTML5, CSS3, JavaScript (ES6+)** - Core technologies
- **Chart.js 4.0** - Revenue and occupancy charts
- **Font Awesome 6.0** - Icon library
- **Animate.css** - CSS animations

### Backend
- **Spring Boot 3.1.3** - Java framework
- **Spring Data JPA** - Database ORM
- **Hibernate 6.2.7** - JPA implementation
- **PostgreSQL** - Supabase cloud database
- **Maven 3.9.8** - Build tool

### Infrastructure
- **Supabase** - Cloud PostgreSQL hosting
- **Java 24.0.1** - Runtime environment
- **Windows Batch/PowerShell** - Launch automation

## 🔧 Configuration

### Backend Configuration
File: `backend/src/main/resources/application.properties`

```properties
# Database (Supabase PostgreSQL)
spring.datasource.url=jdbc:postgresql://db.dpxjebhvxdxrbndxxufw.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=Natraj14@
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# Server
server.port=8080
```

### Frontend Configuration
File: `frontend/script.js`

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

## 🏗️ Building from Source

### Build Backend
```bash
cd backend
D:\Downloads\hotel-management\tools\apache-maven-3.9.8\bin\mvn.cmd clean package -DskipTests
```

### Output
- JAR file: `target/hotel-management-0.0.1-SNAPSHOT.jar`
- Ready to run with: `java -jar target/hotel-management-0.0.1-SNAPSHOT.jar`

## 🐛 Troubleshooting

### Backend won't start
```bash
# Rebuild the project
cd backend
D:\Downloads\hotel-management\tools\apache-maven-3.9.8\bin\mvn.cmd clean package -DskipTests
```

### Port 8080 already in use
```powershell
# Find and kill the process
netstat -ano | findstr :8080
taskkill /PID <process-id> /F
```

### Supabase connection error
- Check internet connection
- Verify credentials in `application.properties`
- Ensure Supabase project is active

### Frontend can't connect to backend
- Verify backend is running on port 8080
- Check browser console (F12) for errors
- Ensure CORS is enabled in backend

### Login fails
- Check backend logs for errors
- Verify user exists in database
- Ensure role matches between login form and database

## 🎨 UI Components

### Login Page
- Luxury gold/navy theme
- Role-based dropdown (Admin/Manager/Receptionist)
- "Add Personnel" button for creating new users
- Animated login form with validation

### Dashboard
- Real-time statistics cards
- Revenue chart (Chart.js)
- Occupancy tracking
- Quick action buttons
- Recent activity feed

### Room Management
- Grid view with room cards
- Status indicators (Available/Occupied/Cleaning/Maintenance)
- Admin-only: Add/Edit/Delete buttons
- Modal forms for room operations

### Guest Management
- Guest list with search/filter
- Check-in/Check-out functionality
- Guest profile details
- Registration form

## 📊 System Features in Detail

### Personnel Management System
- **Add from Login Page**: Click "Add Personnel" button
- **Real-time Validation**: Username availability check
- **Role Assignment**: Admin, Manager, or Receptionist
- **Database Storage**: All data saved to Supabase
- **Immediate Login**: New users can login right away

### Admin Mode
- **Room CRUD**: Full create, read, update, delete for rooms
- **Personnel Management**: Add new staff members
- **Database Control**: Admin populates initial data
- **Role Enforcement**: Manager/Receptionist see read-only UI

### Role-Based Access Control
- **Admin**: Full access to all features
- **Manager**: Can view all data, cannot modify rooms
- **Receptionist**: Guest operations, front desk, limited access

## 🚢 Deployment Options

### Option 1: Local Deployment (Current)
- Backend runs on localhost:8080
- Frontend served as static files
- Supabase cloud database

### Option 2: Cloud Deployment
**Backend:**
- Deploy to Heroku, Railway, or AWS
- Update `application.properties` for production database

**Frontend:**
- Deploy to Netlify, Vercel, or GitHub Pages
- Update `API_BASE_URL` to production backend URL

### Option 3: Docker Deployment
```dockerfile
# Dockerfile for backend
FROM openjdk:24-jdk-slim
COPY target/*.jar app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
```

## 🔒 Security Notes

⚠️ **Current Implementation (Development Mode):**
- Passwords stored in plain text
- No JWT/token authentication
- CORS allows all origins
- No input sanitization
- No rate limiting

🔐 **For Production, Implement:**
1. **Password Hashing**: Use BCrypt for password storage
2. **JWT Tokens**: Token-based authentication
3. **HTTPS**: Secure connections with SSL/TLS
4. **CORS Restriction**: Allow only specific domains
5. **Input Validation**: Server-side validation for all inputs
6. **Rate Limiting**: Prevent brute force attacks
7. **SQL Injection Protection**: Use parameterized queries (JPA handles this)
8. **XSS Protection**: Sanitize user inputs
9. **Session Management**: Implement proper session handling
10. **Logging & Monitoring**: Track security events

## 📈 Future Enhancements

- [ ] Password reset functionality
- [ ] Email notifications for reservations
- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Advanced reporting and analytics
- [ ] Housekeeping management module
- [ ] Multi-property support
- [ ] Mobile app (React Native)
- [ ] Real-time notifications (WebSocket)
- [ ] Document management (invoices, receipts)
- [ ] Customer loyalty program

## 🧪 Testing

### Backend Testing
```bash
cd backend
mvn test
```

### API Testing
Use tools like Postman or curl:
```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get all rooms
curl http://localhost:8080/api/rooms
```

### Database Testing
```sql
-- Connect to Supabase and check data
SELECT * FROM users;
SELECT * FROM rooms;
SELECT * FROM guests;
SELECT * FROM reservations;
```

## 📝 Project Status

✅ **Completed Features:**
- Full backend integration with Supabase PostgreSQL
- Frontend connected to backend APIs
- Personnel management system
- Role-based access control
- Admin mode with room CRUD
- One-click launch scripts
- Real-time dashboard
- Guest management
- Reservation system
- Billing integration
- Complete documentation

🚀 **Ready for Production with Security Enhancements!**

## 📄 License

This project is for educational purposes. Feel free to use and modify.

## 👨‍💻 Author

Created with ❤️ using Spring Boot, PostgreSQL, and Vanilla JavaScript

---

## 🎯 Quick Command Reference

```bash
# One-Click Launch
start-hotel-system.bat

# Manual Backend Start
cd backend
java -jar target\hotel-management-0.0.1-SNAPSHOT.jar

# Rebuild Backend
cd backend
D:\Downloads\hotel-management\tools\apache-maven-3.9.8\bin\mvn.cmd clean package -DskipTests

# Check Running Processes
netstat -ano | findstr :8080

# Kill Process
taskkill /PID <process-id> /F
```

**Ready to manage your luxury hotel! 🏨✨**


## 🎯 Features

### ✨ Frontend Features
- **Role-Based Authentication**: Manager and Receptionist roles
- **Interactive Dashboard**: Real-time statistics, charts (Chart.js), and activity feeds
- **Guest Management**: Register, search, and manage guest information
- **Room Management**: Visual room grid with status indicators (Available, Occupied, Cleaning, Maintenance)
- **Reservation System**: Interactive calendar view with booking management
- **Billing & Payments**: Track payments and generate invoices
- **Front Desk Operations**: Concierge services, lost & found, key card tracking
- **Luxury UI**: Gold gradient theme, animations, glass morphism effects
- **Responsive Design**: Mobile-friendly with breakpoints

### 🔧 Backend Features
- **Spring Boot 3.1.3**: RESTful API architecture
- **MySQL Database**: Persistent data storage with JPA/Hibernate
- **CRUD Operations**: Complete operations for Guests, Rooms, and Reservations
- **Authentication API**: Secure login endpoint
- **CORS Enabled**: Frontend-backend communication
- **Data Initialization**: Automatic sample data loading
- **Lombok**: Reduced boilerplate code

## 🏗️ Architecture

```
hotel-management/
├── frontend/                    # Vanilla JS, HTML, CSS
│   ├── index.html              # Main entry point
│   ├── script.js               # Application logic with API integration
│   └── styles.css              # Luxury-themed styling
│
├── backend/                     # Spring Boot backend
│   ├── src/main/java/com/hotel/management/
│   │   ├── HotelManagementApplication.java
│   │   ├── config/
│   │   │   ├── CorsConfig.java              # CORS configuration
│   │   │   └── DataInitializer.java         # Sample data loader
│   │   ├── controller/
│   │   │   ├── AuthController.java          # Authentication API
│   │   │   ├── GuestController.java         # Guest CRUD API
│   │   │   ├── ReservationController.java   # Reservation CRUD API
│   │   │   └── RoomController.java          # Room CRUD API
│   │   ├── model/
│   │   │   ├── Guest.java                   # JPA Entity
│   │   │   ├── Reservation.java             # JPA Entity
│   │   │   ├── Room.java                    # JPA Entity
│   │   │   ├── LoginRequest.java
│   │   │   └── LoginResponse.java
│   │   ├── repository/
│   │   │   ├── GuestRepository.java
│   │   │   ├── ReservationRepository.java
│   │   │   └── RoomRepository.java
│   │   └── service/
│   │       ├── GuestService.java
│   │       ├── ReservationService.java
│   │       └── RoomService.java
│   └── pom.xml
│
├── docs/                        # Documentation files
│   ├── ARCHITECTURE.md
│   ├── SUPABASE_SETUP_GUIDE.md
│   ├── TESTING_GUIDE.md
│   └── ... (all other .md files)
│
├── scripts/                     # Launch and utility scripts
│   ├── start-hotel-system.bat
│   ├── start-hotel-system.ps1
│   ├── start-backend-ipv4.bat
│   └── FIX_ROOM_AVAILABILITY.sql
│
├── tools/                       # Build tools (Maven)
│   └── apache-maven-3.9.8/
│
├── .gitignore                   # Git ignore rules
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (JDK)
- **Maven 3.6+**
- **MySQL 8.0+**
- **Modern Web Browser** (Chrome, Firefox, Edge)

### Database Setup

1. **Install MySQL** (if not already installed)

2. **Create Database** (optional - auto-created by application):
```sql
CREATE DATABASE hotel_management;
```

3. **Configure Database** (if using different credentials):
   Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hotel_management?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
```

### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Build the project**:
```bash
mvn clean install
```

3. **Run the Spring Boot application**:
```bash
mvn spring-boot:run
```

4. **Verify backend is running**:
   - Backend will start on `http://localhost:8080`
   - Check console for: `✅ Initialized X rooms`, `✅ Initialized X guests`, etc.

### Frontend Setup

1. **Open the frontend**:
   - **Option 1** (VS Code with Live Server):
     - Install "Live Server" extension
     - Right-click `frontend/index.html` → "Open with Live Server"
   
   - **Option 2** (Direct browser):
     - Open `frontend/index.html` in your browser
     - Note: Some features may require a web server

2. **Access the application**:
   - Frontend will open at `http://localhost:5500` (or `file://...`)

## 👤 Login Credentials

### Manager Account
- **Username**: `manager`
- **Password**: `mgr456`
- **Access**: Full system access (Dashboard, Guests, Rooms, Reservations, Billing)

### Receptionist Account
- **Username**: `reception`
- **Password**: `desk789`
- **Access**: Dashboard, Guests, Rooms, Reservations, Front Desk

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/login          - User login
GET    /api/auth/validate       - Session validation
```

### Guests
```
GET    /api/guests              - Get all guests
GET    /api/guests/{id}         - Get guest by ID
POST   /api/guests              - Create new guest
PUT    /api/guests/{id}         - Update guest
DELETE /api/guests/{id}         - Delete guest
GET    /api/guests/status/{status} - Get guests by status
```

### Rooms
```
GET    /api/rooms               - Get all rooms
GET    /api/rooms/{id}          - Get room by ID
POST   /api/rooms               - Create new room
PUT    /api/rooms/{id}          - Update room
DELETE /api/rooms/{id}          - Delete room
```

### Reservations
```
GET    /api/reservations        - Get all reservations
GET    /api/reservations/{id}   - Get reservation by ID
POST   /api/reservations        - Create new reservation
PUT    /api/reservations/{id}   - Update reservation
DELETE /api/reservations/{id}   - Delete reservation
GET    /api/reservations/status/{status} - Get by status
GET    /api/reservations/date-range?start={date}&end={date} - Get by date range
```

## 🧪 Testing the Integration

1. **Start the backend** (port 8080)
2. **Open the frontend** in browser
3. **Login** with manager/mgr456
4. **Register a new guest**:
   - Go to "Guest Management"
   - Click "Register New Guest"
   - Fill form and submit
5. **Verify in database**:
```sql
USE hotel_management;
SELECT * FROM guests;
SELECT * FROM rooms;
SELECT * FROM reservations;
```

## 📊 Sample Data

The system auto-initializes with:
- **8 Rooms**: Standard (101, 102), Deluxe (201-203), Suite (301-303)
- **3 Guests**: John Smith, Sarah Johnson, Mike Wilson
- **2 Reservations**: Emma Davis, Robert Brown

## 🛠️ Technologies Used

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Chart.js (Data visualization)
- Font Awesome (Icons)
- Animate.css (Animations)

### Backend
- Spring Boot 3.1.3
- Spring Data JPA
- MySQL 8.0
- Lombok
- Maven

## 🔧 Configuration

### API Base URL
Edit in `frontend/script.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### Backend Port
Edit in `application.properties`:
```properties
server.port=8080
```

### CORS Configuration
Already configured in `CorsConfig.java` to allow all origins (`*`).  
For production, restrict to specific domains:
```java
.allowedOrigins("https://yourdomain.com")
```

## 🚢 Deployment

### Backend (Spring Boot)

**Option 1: JAR file**
```bash
mvn clean package
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar
```

**Option 2: Docker**
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/*.jar app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
```

### Frontend

**Option 1: Static Hosting**
- Upload `frontend/index.html`, `frontend/script.js`, `frontend/styles.css` to:
  - Netlify, Vercel, GitHub Pages, AWS S3, etc.

**Option 2: Spring Boot Static Resources**
- Move frontend files to `src/main/resources/static/`
- Access via `http://localhost:8080/`

## 🐛 Troubleshooting

### Backend won't start
- **Check MySQL**: Ensure MySQL is running on port 3306
- **Check credentials**: Verify username/password in `application.properties`
- **Check port**: Ensure port 8080 is not in use

### Frontend can't connect to backend
- **CORS error**: Check browser console - backend CORS should allow your origin
- **Backend not running**: Verify backend is at `http://localhost:8080`
- **API URL**: Check `API_BASE_URL` in `frontend/script.js`

### Database errors
```bash
# Check MySQL status
mysql -u root -p
SHOW DATABASES;
USE hotel_management;
SHOW TABLES;
```

## 🎨 Design Highlights

- **Luxury Theme**: Navy background (#0f172a), gold gradients (#fbbf24 → #f59e0b)
- **Glass Morphism**: Translucent cards with backdrop blur
- **Animations**: Fade-ins, slide-ins, shimmer effects
- **Accessibility**: Focus indicators, keyboard navigation, reduced motion support

## 📈 Future Enhancements

- [ ] JWT authentication with Spring Security
- [ ] Email notifications for reservations
- [ ] Payment gateway integration
- [ ] Advanced reporting and analytics
- [ ] Housekeeping management
- [ ] Multi-property support
- [ ] Mobile app (React Native)

## 📝 License

This project is for educational purposes. Feel free to use and modify.

## 👨‍💻 Author

Created with ❤️ using Spring Boot and Vanilla JavaScript

---

## 🎯 Quick Start Commands

```bash
# Terminal 1 - Backend
cd backend
mvn spring-boot:run

# Terminal 2 - Frontend (if using http-server)
npm install -g http-server
http-server frontend -p 5500

# Or just open frontend/index.html in browser
```

**Ready to go! 🚀**
