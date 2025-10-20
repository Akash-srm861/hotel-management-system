# Room Availability Fix Guide

## 🔍 Problem Diagnosis

You mentioned: "available rooms are showing occupied"

This means the database `available` boolean values are likely **inverted** or **not synchronized with guest bookings**.

---

## 📊 How It Should Work

### Backend (Database):
```sql
available = true  → Room is FREE (can be booked)
available = false → Room is OCCUPIED (has a guest)
```

### Frontend (Display):
```javascript
available = true  → Shows "Available" (green)
available = false → Shows "Occupied" (red)
```

### Conversion Code (script.js line 168):
```javascript
status: room.available ? 'available' : 'occupied'
```
✅ This is correct - no changes needed in frontend!

---

## 🛠️ Fix Instructions

### Step 1: Run Diagnostic Query
Open Supabase SQL Editor and run:

```sql
-- See which rooms are marked as available/occupied
SELECT room_number, type, available FROM rooms ORDER BY room_number;

-- See which guests are checked in
SELECT name, room_number, status FROM guests WHERE status = 'Checked In';
```

### Step 2: Identify the Issue

**Scenario A: All rooms show opposite values**
- Room 101 has no guest but `available = false` (shows Occupied) ❌
- Room 102 has a guest but `available = true` (shows Available) ❌
- **Solution**: Values are INVERTED - run the inversion fix

**Scenario B: Some rooms are wrong**
- Some rooms don't match their guest status
- **Solution**: Run synchronization fix

### Step 3: Apply Fix

Use the file I created: **`FIX_ROOM_AVAILABILITY.sql`**

1. Open the file
2. Run **STEP 1** (diagnosis query) - see current status
3. Run **STEP 2** (check guest-room sync) - find mismatches
4. If ALL rooms are inverted, uncomment and run **STEP 3**:
   ```sql
   UPDATE rooms SET available = NOT available;
   ```
5. Run **STEP 4** (force sync with guests) - ensures correctness
6. Run **STEP 5** (verification) - confirm it's fixed

---

## ✅ Quick Fix (Run This Now)

If you just want to fix it immediately, run this in Supabase:

```sql
-- Force correct availability based on actual guest bookings

-- Make all rooms available first
UPDATE rooms SET available = true;

-- Then mark rooms as occupied if they have checked-in guests
UPDATE rooms 
SET available = false 
WHERE room_number IN (
    SELECT DISTINCT room_number 
    FROM guests 
    WHERE status = 'Checked In' 
    AND room_number IS NOT NULL
);

-- Verify
SELECT 
    room_number,
    available,
    CASE WHEN available THEN 'Shows: Available ✅' ELSE 'Shows: Occupied ✅' END as display
FROM rooms 
ORDER BY room_number;
```

---

## 🔄 After Fix - Test in Application

1. **Refresh the frontend** (Ctrl+F5 or clear cache)
2. Go to **Room Management**
3. Check if room statuses are correct:
   - Empty rooms → Green "Available"
   - Booked rooms → Red "Occupied"
4. Try to **book a guest** to an available room
5. Check if room status changes to "Occupied" ✅

---

## 🎯 Root Cause

The backend `GuestService.java` has `@Transactional` methods that automatically update room availability:

```java
// When guest is assigned a room
public void updateRoomAvailability(String roomNumber, boolean available)

// When guest checks in
room.setAvailable(false)  // Mark as occupied

// When guest checks out
room.setAvailable(true)   // Mark as available
```

**But this only works if:**
1. Backend server is running ✅
2. Guests are created through the API (not manual SQL inserts)
3. Initial room data has correct `available` values

---

## 📝 Prevention

To avoid this issue in the future:

1. ✅ Always use the application to create guests (uses API)
2. ✅ Don't manually update `available` field in database
3. ✅ Let the backend handle room status automatically
4. ✅ If you insert rooms via SQL, always set `available = true`

---

## 🚨 Emergency Reset

If everything is messed up, reset all rooms:

```sql
-- Delete all guests
DELETE FROM guests;

-- Delete all invoices
DELETE FROM invoices;

-- Reset all rooms to available
UPDATE rooms SET available = true;

-- Verify
SELECT COUNT(*) as available_rooms FROM rooms WHERE available = true;
```

Then start fresh by booking guests through the UI! 🎯
