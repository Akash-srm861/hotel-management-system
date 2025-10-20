# 🔧 Supabase Connection Issue - DNS Resolution Failed

## 🚨 Current Problem

Your application **cannot connect to Supabase** because of a DNS resolution error:
```
java.net.UnknownHostException: db.dpxjebhvxdxrbndxxufw.supabase.co
```

This means your computer cannot find the Supabase server's IP address.

## ✅ Solutions (Try in Order)

### Solution 1: Check Internet Connection

```powershell
# Test general internet connectivity
ping google.com

# Test if you can reach Supabase
ping db.dpxjebhvxdxrbndxxufw.supabase.co
```

If ping fails, check your internet connection.

---

### Solution 2: Flush DNS Cache

```powershell
# Clear DNS cache (Run PowerShell as Administrator)
ipconfig /flushdns

# Try to connect again after flushing
```

---

### Solution 3: Change DNS Server

Your DNS server might be blocking or unable to resolve Supabase.

**Option A: Use Google DNS**
```powershell
# Run PowerShell as Administrator
# Change DNS to Google DNS (8.8.8.8 and 8.8.4.4)

# Find your network adapter name first
Get-NetAdapter

# Set DNS (replace "Ethernet" with your adapter name)
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses ("8.8.8.8","8.8.4.4")

# Or for Wi-Fi
Set-DnsClientServerAddress -InterfaceAlias "Wi-Fi" -ServerAddresses ("8.8.8.8","8.8.4.4")
```

**Option B: Use Cloudflare DNS (1.1.1.1)**
```powershell
# Run PowerShell as Administrator
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses ("1.1.1.1","1.0.0.1")
```

---

### Solution 4: Add to Hosts File (Temporary Workaround)

If DNS still doesn't work, manually add the IP:

1. **Find Supabase IP Address:**
```powershell
# Use a different computer or phone with internet
nslookup db.dpxjebhvxdxrbndxxufw.supabase.co
```

2. **Edit Hosts File:**
```powershell
# Run Notepad as Administrator
notepad C:\Windows\System32\drivers\etc\hosts

# Add this line (replace X.X.X.X with actual IP):
# X.X.X.X db.dpxjebhvxdxrbndxxufw.supabase.co
```

---

### Solution 5: Check Firewall/Antivirus

1. **Windows Firewall:**
   - Open Windows Defender Firewall
   - Allow Java through firewall
   - Allow outbound connections on port 5432

2. **Antivirus:**
   - Temporarily disable antivirus
   - Try connecting again
   - If it works, add Java to antivirus exceptions

---

### Solution 6: Use VPN or Different Network

If your network/ISP is blocking Supabase:
```powershell
# Try from:
# - Mobile hotspot
# - Different Wi-Fi network
# - VPN connection
```

---

### Solution 7: Verify Supabase Project Status

1. Go to: https://supabase.com/dashboard
2. Login to your account
3. Check if project `dpxjebhvxdxrbndxxufw` is:
   - ✅ Active and running
   - ❌ Paused (unpause it)
   - ❌ Deleted (create new project)

---

## 🧪 Test Connection

After trying solutions, test with:

```powershell
# Test DNS resolution
nslookup db.dpxjebhvxdxrbndxxufw.supabase.co

# Test connectivity
Test-NetConnection -ComputerName db.dpxjebhvxdxrbndxxufw.supabase.co -Port 5432

# If both succeed, rebuild and start:
cd "c:\Users\THIS PC\Downloads\hotel-management-complete\hotel-management\backend"
mvn clean package -DskipTests
java -jar target/hotel-management-0.0.1-SNAPSHOT.jar
```

---

## 📋 Configuration Files

Your current Supabase configuration is correct:
- **Host:** `db.dpxjebhvxdxrbndxxufw.supabase.co`
- **Port:** `5432`
- **Database:** `postgres`
- **Username:** `postgres`
- **Password:** `Akash&rmcy@` ✅ (Updated)

The issue is **network/DNS**, not configuration.

---

## ⚡ Quick Diagnostic

Run this to diagnose:

```powershell
# 1. Test internet
ping -n 4 google.com

# 2. Test DNS resolution
nslookup db.dpxjebhvxdxrbndxxufw.supabase.co

# 3. Test Supabase connection
Test-NetConnection -ComputerName db.dpxjebhvxdxrbndxxufw.supabase.co -Port 5432

# 4. Check current DNS servers
Get-DnsClientServerAddress
```

---

## 🎯 Most Common Causes

1. ❌ **ISP/Network blocking Supabase** → Try different network or VPN
2. ❌ **Firewall blocking port 5432** → Allow in firewall settings
3. ❌ **DNS server cannot resolve** → Change to Google DNS (8.8.8.8)
4. ❌ **Antivirus blocking connection** → Temporarily disable to test
5. ❌ **Supabase project paused** → Check dashboard and unpause

---

## 💡 Next Steps

1. **Try Solution 2** (Flush DNS) - Quickest fix
2. **Try Solution 3** (Change DNS to Google DNS) - Most effective
3. **Try Solution 6** (Different network) - If ISP blocking
4. Test connection with commands above
5. Once connection works, rebuild and start the backend

---

**Important:** Keep database as PostgreSQL only (Supabase). No H2 support added.
