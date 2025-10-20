# 🐘 Supabase PostgreSQL Database Setup Guide

## 🔍 Current Issue

Your application is configured to use Supabase PostgreSQL, but it's **falling back to H2 in-memory database**. This means:
- ❌ Data disappears when the server stops
- ❌ Data is NOT being saved to Supabase
- ❌ You can't see data in Supabase dashboard

## ✅ Solution Steps

### Step 1: Verify Supabase Configuration

Your current configuration in `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://db.dpxjebhvxdxrbndxxufw.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=Natraj14@
```

### Step 2: Check Network Connectivity

Test if you can reach Supabase:
```powershell
# Test connection to Supabase (PowerShell)
Test-NetConnection -ComputerName db.dpxjebhvxdxrbndxxufw.supabase.co -Port 5432
```

### Step 3: Verify Supabase Credentials

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: `dpxjebhvxdxrbndxxufw`
3. Go to **Settings** → **Database**
4. Verify the connection details:
   - **Host:** `db.dpxjebhvxdxrbndxxufw.supabase.co`
   - **Port:** `5432`
   - **Database:** `postgres`
   - **Username:** `postgres`
   - **Password:** (your password)

### Step 4: Rebuild the Application

The JAR file needs to be rebuilt to ensure PostgreSQL driver is included:

```powershell
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend"

# Clean and rebuild
.\mvnw.cmd clean package -DskipTests

# Or if you have Maven installed:
mvn clean package -DskipTests
```

### Step 5: Start with Verbose Logging

Start the application to see detailed connection logs:

```powershell
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend"
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar --debug
```

Look for these in the logs:
- ✅ `HikariPool-1 - Start completed` with PostgreSQL URL
- ❌ `H2 console available` means it's using H2 (wrong!)
- ❌ `Connection refused` means network/firewall issue
- ❌ `Authentication failed` means wrong password

## 🔧 Alternative: Use H2 for Development

If you want to use H2 in-memory database for testing, you need to:

1. Add H2 dependency to `pom.xml`:
```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

2. Create `application-dev.properties` for H2:
```properties
# H2 Database Configuration
spring.datasource.url=jdbc:h2:mem:hoteldb
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.h2.console.enabled=true
```

3. Run with dev profile:
```powershell
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar --spring.profiles.active=dev
```

## 🎯 Recommended Approach

### For Production (Supabase):
```powershell
# Use default profile (uses application.properties with Supabase)
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar
```

### For Development (H2):
```powershell
# Use dev profile (uses H2 in-memory)
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar --spring.profiles.active=dev
```

## 🔍 Troubleshooting

### Error: "Connection timed out"
- **Cause:** Firewall blocking port 5432
- **Solution:** Check your firewall/antivirus settings
- **Solution:** Try from a different network

### Error: "Authentication failed"
- **Cause:** Wrong password
- **Solution:** Reset password in Supabase dashboard
- **Solution:** Update `application.properties`

### Error: "No suitable driver found"
- **Cause:** PostgreSQL driver not in classpath
- **Solution:** Rebuild the project: `mvn clean package`

### Data not appearing in Supabase
- **Cause:** Application using H2 instead of PostgreSQL
- **Solution:** Check logs for `H2 console` message
- **Solution:** Verify connection string in logs

## 📊 Check Which Database is Being Used

Look at startup logs:

### ✅ Using PostgreSQL (Correct):
```
HikariPool-1 - Added connection conn0: url=jdbc:postgresql://db.dpxjebhvxdxrbndxxufw.supabase.co:5432/postgres
```

### ❌ Using H2 (Wrong):
```
HikariPool-1 - Added connection conn0: url=jdbc:h2:mem:hoteldb user=SA
H2 console available at '/h2-console'
```

## 🚀 Quick Fix Commands

```powershell
# Navigate to backend
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend"

# Clean and rebuild
.\mvnw.cmd clean package -DskipTests

# Test connection
Test-NetConnection -ComputerName db.dpxjebhvxdxrbndxxufw.supabase.co -Port 5432

# Start with debug logging
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar --debug --logging.level.org.springframework.jdbc=DEBUG
```

## 📝 Notes

- H2 is an **in-memory** database - all data lost on restart
- PostgreSQL (Supabase) is **persistent** - data saved permanently
- The application needs to be rebuilt after changing dependencies
- Check the startup logs carefully to see which database is being used

---

**Need Help?** Check the logs for error messages and search for the specific error text.
