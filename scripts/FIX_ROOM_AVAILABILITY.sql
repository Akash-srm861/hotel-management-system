-- ============================================
-- ROOM AVAILABILITY FIX SCRIPT
-- Diagnose and Fix Room Availability Issues
-- ============================================

-- STEP 1: Check current room availability status
-- Run this first to see what's wrong
SELECT 
    room_number,
    type,
    price,
    available,
    CASE 
        WHEN available = true THEN 'Should show: AVAILABLE'
        WHEN available = false THEN 'Should show: OCCUPIED'
    END as expected_display,
    description
FROM rooms
ORDER BY room_number;

-- ============================================
-- STEP 2: Check if any guests are assigned to rooms
-- ============================================
SELECT 
    g.name as guest_name,
    g.room_number,
    g.status as guest_status,
    r.available as room_available,
    CASE 
        WHEN g.status = 'Checked In' AND r.available = true THEN '⚠️ WRONG: Guest checked in but room shows available!'
        WHEN g.status = 'Checked In' AND r.available = false THEN '✅ CORRECT: Guest checked in and room shows occupied'
        WHEN g.status = 'Checked Out' AND r.available = false THEN '⚠️ WRONG: Guest checked out but room still occupied!'
        WHEN g.status = 'Checked Out' AND r.available = true THEN '✅ CORRECT: Guest checked out and room available'
        ELSE 'Check manually'
    END as validation
FROM guests g
LEFT JOIN rooms r ON g.room_number = r.room_number
WHERE g.room_number IS NOT NULL
ORDER BY g.room_number;

-- ============================================
-- STEP 3: Fix inverted availability (if all rooms are backwards)
-- ============================================
-- ONLY RUN THIS IF YOUR DIAGNOSIS SHOWS ALL ROOMS ARE INVERTED
-- This will flip all true to false and false to true

-- UNCOMMENT THE LINE BELOW TO FIX INVERTED VALUES:
-- UPDATE rooms SET available = NOT available;

-- ============================================
-- STEP 4: Force correct room availability based on guests
-- ============================================
-- This ensures rooms match their actual occupancy status

-- Set all rooms with NO assigned checked-in guests to AVAILABLE
UPDATE rooms 
SET available = true 
WHERE room_number NOT IN (
    SELECT DISTINCT room_number 
    FROM guests 
    WHERE status = 'Checked In' 
    AND room_number IS NOT NULL
);

-- Set all rooms WITH assigned checked-in guests to OCCUPIED
UPDATE rooms 
SET available = false 
WHERE room_number IN (
    SELECT DISTINCT room_number 
    FROM guests 
    WHERE status = 'Checked In' 
    AND room_number IS NOT NULL
);

-- ============================================
-- STEP 5: Verification - Run after fixes
-- ============================================
SELECT 
    COUNT(*) as total_rooms,
    SUM(CASE WHEN available = true THEN 1 ELSE 0 END) as available_rooms,
    SUM(CASE WHEN available = false THEN 1 ELSE 0 END) as occupied_rooms
FROM rooms;

SELECT 
    'Guests checked in: ' || COUNT(*) as info
FROM guests 
WHERE status = 'Checked In';

-- ============================================
-- EXPECTED RESULTS:
-- ============================================
-- Available rooms (available = true) should show as "Available" in UI
-- Occupied rooms (available = false) should show as "Occupied" in UI
-- Rooms with checked-in guests MUST have available = false
-- Rooms without guests SHOULD have available = true
