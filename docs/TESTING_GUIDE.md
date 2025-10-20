# 🧪 Hotel Management System - Testing Guide

## Quick Testing Steps

### Prerequisites
✅ Backend running on port 3000  
✅ Frontend files accessible  
✅ Modern web browser (Chrome/Firefox/Edge)

---

## Test Scenario 1: Room Availability Synchronization

### **Objective**: Verify that room availability updates automatically when guests are assigned/checked out

**Steps**:

1. **Login to System**
   - Open `frontend/index.html` in browser
   - Login: Username = `admin`, Password = `admin123`, Role = `Admin`
   - ✅ Expected: Dashboard loads successfully

2. **Add a Room**
   - Click "Room Management" in sidebar
   - Click "+ Add Room" button
   - Fill in:
     - Room Number: `101`
     - Type: `Deluxe`
     - Price: `5000`
     - Description: `Luxury room with sea view`
   - Click "Add Room"
   - ✅ Expected: Room appears in list with status "Available" (green)

3. **Check-In a Guest**
   - Click "Guest Management" in sidebar
   - Click "+ Add Guest" button
   - Fill in:
     - Name: `John Doe`
     - Email: `john@example.com`
     - Phone: `9876543210`
     - Room Number: Select `101` from dropdown
     - Check-in Date: Today's date
     - Check-out Date: Tomorrow's date
     - Status: `Checked In`
   - Click "Register Guest"
   - ✅ Expected: Guest added successfully

4. **Verify Room Status Changed**
   - Click "Room Management" in sidebar
   - Find Room 101
   - ✅ Expected: Status changed to "Occupied" (red badge)
   - ✅ CRITICAL: If room still shows "Available", the sync is broken ❌

5. **Generate Invoice and Process Payment**
   - Click "Billing" in sidebar
   - Click "Generate Invoice" button
   - Select guest: `John Doe - Room 101`
   - System auto-fills room rate, dates, nights
   - Add service charges: `500` (optional)
   - Select payment method: `Cash`
   - Click "Save Invoice"
   - ✅ Expected: Success message with invoice number (e.g., INV-2025-00001)

6. **Verify Room Available Again**
   - Click "Room Management" in sidebar
   - Find Room 101
   - ✅ Expected: Status changed back to "Available" (green badge)
   - ✅ CRITICAL: If room still shows "Occupied", checkout sync is broken ❌

7. **Verify Guest Checked Out**
   - Click "Guest Management" in sidebar
   - Find John Doe
   - ✅ Expected: Status badge shows "Checked Out"

---

## Test Scenario 2: Invoice & Revenue Tracking

### **Objective**: Verify that invoices are saved and revenue is tracked

**Steps**:

1. **Check Pending Invoices**
   - Add another guest (like Scenario 1, steps 3-4)
   - Click "Billing" in sidebar
   - Check "Pending Payments" section
   - ✅ Expected: Guest appears with "Pending" status

2. **Generate Invoice Without Payment**
   - Click "Generate Invoice"
   - Select the new guest
   - Do NOT select payment method (leave empty)
   - Click "Save Invoice"
   - ✅ Expected: Invoice created with "Pending" status
   - ✅ Expected: Invoice appears in "Pending Payments" with amount

3. **Process Payment Later**
   - Use API endpoint or create a "Process Payment" button
   - Call: `PUT /api/invoices/{id}/pay` with payment method
   - ✅ Expected: Invoice moves to "Recent Transactions"
   - ✅ Expected: Room becomes available
   - ✅ Expected: Guest status becomes "Checked Out"

4. **Check Revenue**
   - Open browser console (F12)
   - Run: 
   ```javascript
   fetch('http://localhost:3000/api/invoices/revenue/total')
     .then(r => r.json())
     .then(data => console.log('Total Revenue:', data.totalRevenue))
   ```
   - ✅ Expected: Revenue amount displayed (sum of all paid invoices)

5. **View All Invoices**
   - Console command:
   ```javascript
   fetch('http://localhost:3000/api/invoices')
     .then(r => r.json())
     .then(invoices => console.table(invoices))
   ```
   - ✅ Expected: Table of all invoices with details

---

## Test Scenario 3: Room Change During Stay

### **Objective**: Verify that changing a guest's room updates both old and new room availability

**Steps**:

1. **Add Two Rooms**
   - Add Room 102 (any type/price)
   - Add Room 103 (any type/price)
   - ✅ Expected: Both rooms show "Available"

2. **Check In Guest to Room 102**
   - Add guest with Room 102, status "Checked In"
   - ✅ Expected: Room 102 → "Occupied"
   - ✅ Expected: Room 103 → "Available"

3. **Change Guest Room**
   - Click "Edit" button for the guest
   - Change Room Number from 102 to 103
   - Keep status as "Checked In"
   - Click "Update Guest"
   - ✅ Expected: Update successful

4. **Verify Room Swap**
   - Go to Room Management
   - ✅ Expected: Room 102 → "Available" (freed up)
   - ✅ Expected: Room 103 → "Occupied" (now occupied)
   - ✅ CRITICAL: Both rooms must update correctly ✅

---

## Test Scenario 4: Data Validation

### **Objective**: Verify that duplicate emails and invalid data are rejected

**Steps**:

1. **Try Duplicate Email**
   - Add guest with email: `test@example.com`
   - Try adding another guest with same email
   - ✅ Expected: Error message "Guest with email already exists"

2. **Try Check-In Without Room**
   - Add guest with status "Checked In" but no room number
   - ✅ Expected: Either validation error or no room update attempted

3. **Try Generating Invoice for Guest Without Room**
   - Add guest with no room assigned
   - Try to generate invoice
   - ✅ Expected: Error "Guest has no room assigned"

---

## Test Scenario 5: Multi-Guest Workflow

### **Objective**: Verify system handles multiple simultaneous guests correctly

**Steps**:

1. **Add 5 Rooms** (101-105)
2. **Check In 3 Guests** (Rooms 101, 102, 103)
   - ✅ Expected: Rooms 101, 102, 103 → "Occupied"
   - ✅ Expected: Rooms 104, 105 → "Available"

3. **Generate Invoice for Guest in Room 101**
   - ✅ Expected: Invoice created
   - ✅ Expected: Only Room 101 freed
   - ✅ Expected: Rooms 102, 103 still occupied

4. **Check Dashboard Statistics**
   - Total Rooms: 5
   - Occupied: 2 (after checkout)
   - Available: 3
   - ✅ Expected: Numbers match reality

---

## Common Issues & Solutions

### Issue 1: Room Stays "Available" After Check-In
**Symptoms**: Guest assigned to room but room.available = true in database  
**Cause**: GuestService not calling updateRoomAvailability()  
**Solution**: ✅ Fixed in this implementation

### Issue 2: Room Stays "Occupied" After Checkout
**Symptoms**: Payment processed but room still unavailable  
**Cause**: InvoiceService.processPayment() not updating room  
**Solution**: ✅ Fixed in this implementation

### Issue 3: No Revenue Showing
**Symptoms**: Invoices created but revenue = 0  
**Cause**: Revenue query only counts paid invoices  
**Solution**: Make sure invoices have paymentStatus = "Paid"

### Issue 4: Frontend Shows Old Data
**Symptoms**: Room status not updating in UI  
**Cause**: Frontend cache, need to refresh  
**Solution**: Call `await loadRooms()` after operations

---

## API Testing with cURL/Postman

### Generate Invoice
```bash
curl -X POST http://localhost:3000/api/invoices/generate \
  -H "Content-Type: application/json" \
  -d '{
    "guestId": 1,
    "serviceCharges": 500,
    "discount": 0,
    "notes": "Test invoice"
  }'
```

### Process Payment
```bash
curl -X PUT http://localhost:3000/api/invoices/1/pay \
  -H "Content-Type: application/json" \
  -d '{
    "paymentMethod": "Cash"
  }'
```

### Get Total Revenue
```bash
curl http://localhost:3000/api/invoices/revenue/total
```

### Get All Invoices
```bash
curl http://localhost:3000/api/invoices
```

---

## Database Verification Queries

### Check Room Availability
```sql
SELECT room_number, available, type 
FROM rooms 
ORDER BY room_number;
```

### Check Guest-Room Mapping
```sql
SELECT name, room_number, status, check_in, check_out 
FROM guests 
ORDER BY id;
```

### Check Invoice Records
```sql
SELECT invoice_number, guest_name, room_number, 
       total_amount, payment_status, paid_at 
FROM invoices 
ORDER BY created_at DESC;
```

### Calculate Total Revenue
```sql
SELECT SUM(total_amount) as total_revenue 
FROM invoices 
WHERE payment_status = 'Paid';
```

---

## Success Criteria

✅ **Pass**: All rooms sync correctly with guest status  
✅ **Pass**: Invoices saved to database  
✅ **Pass**: Revenue tracking accurate  
✅ **Pass**: Room changes handled properly  
✅ **Pass**: Data validation working  
✅ **Pass**: Multi-guest scenarios work  

❌ **Fail**: Any room availability mismatch  
❌ **Fail**: Invoice not saved to database  
❌ **Fail**: Revenue calculation incorrect  
❌ **Fail**: Room not freed after checkout  

---

## Performance Testing

### Load Test Scenario:
1. Add 100 rooms
2. Check in 100 guests
3. Generate 100 invoices
4. Process 100 payments
5. ✅ Expected: All operations complete successfully
6. ✅ Expected: All rooms back to available
7. ✅ Expected: Revenue = sum of all invoices

---

## Final Verification

Run all 5 test scenarios above. If all pass:

✅ **System is production-ready**  
✅ **Zero errors achieved**  
✅ **Professional-grade implementation confirmed**

---

**Happy Testing! 🎉**

If you encounter any issues, check:
1. Backend logs for errors
2. Browser console for frontend errors
3. Database records for data consistency
4. API responses for validation messages

**Status**: Ready for deployment ✅
