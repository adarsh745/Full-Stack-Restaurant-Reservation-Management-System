# Quick Start Guide - Testing Reservation Validation

## Prerequisites
- Backend server running on `http://localhost:5000`
- Frontend server running on `http://localhost:5173` (or your configured port)
- Database seeded with tables (run `node seed.js` if not done)
- User account created and logged in

## Step-by-Step Testing

### Test 1: Successful Reservation ✅

1. **Navigate to Create Reservation**
   - Click "Book a Table" or navigate to `/reservations/create`

2. **Fill in the form:**
   - Date: Tomorrow's date
   - Time: 19:00 (7:00 PM)
   - Guests: 2

3. **Submit**
   - Expected: ✅ Success toast: "Reservation confirmed for Table 1"
   - You'll be redirected to "My Reservations" page

---

### Test 2: Double Booking Prevention ❌

1. **Try to book the same slot again:**
   - Date: Same as Test 1
   - Time: 19:00
   - Guests: 2

2. **Submit**
   - Expected: ❌ Error toast with:
     - **Message**: "No tables available at the selected time"
     - **Details**: "All tables that can seat 2 guests are already reserved between 19:00 and 21:00."
     - **Suggestions**: "💡 Available times: 18:00, 20:00, 21:00"

---

### Test 3: Overlapping Time ❌

1. **Try to book overlapping time:**
   - Date: Same as Test 1
   - Time: 20:00 (overlaps with 19:00-21:00)
   - Guests: 2

2. **Submit**
   - Expected: ❌ Error (if only one table for 2 people)
   - OR: ✅ Success (if multiple tables for 2 people available)

---

### Test 4: Sequential Booking (No Overlap) ✅

1. **Book right after existing reservation:**
   - Date: Same as Test 1
   - Time: 21:00 (starts when previous ends)
   - Guests: 2

2. **Submit**
   - Expected: ✅ Success - No overlap since end time = start time

---

### Test 5: Too Many Guests ❌

1. **Try to book with too many guests:**
   - Date: Tomorrow
   - Time: 18:00
   - Guests: 25

2. **Submit**
   - Expected: ❌ Error: "Party size too large"
   - Details: "Maximum party size is 20 guests. Please contact us directly for larger groups."

---

### Test 6: Insufficient Capacity ❌

1. **Try to book more than largest table:**
   - Date: Tomorrow
   - Time: 18:00
   - Guests: 12 (if largest table is 8)

2. **Submit**
   - Expected: ❌ Error: "No tables available for your party size"
   - Details: "We don't have any tables that can accommodate 12 guests. Our largest table seats 8 people."

---

### Test 7: Multiple Tables - Auto Assignment ✅

1. **Book first table:**
   - Date: Tomorrow
   - Time: 12:00
   - Guests: 2
   - Expected: Table 1 assigned

2. **Book second reservation (same time):**
   - Date: Tomorrow
   - Time: 12:00
   - Guests: 2
   - Expected: Table 2 assigned (automatic!)

---

## Visual Indicators

### Success Toast (Green)
```
✅ Reservation confirmed for Table 3
```

### Error Toast (Red) with Details
```
❌ No tables available at the selected time

All tables that can seat 4 guests are already 
reserved between 19:00 and 21:00.

💡 Available times: 18:00, 20:00, 21:00
```

---

## Checking Your Reservations

1. Navigate to "My Reservations" page
2. You should see all your active reservations
3. Each card shows:
   - Table number
   - Date and time
   - Number of guests
   - Status (Active/Cancelled)

---

## Admin View (If you have admin access)

1. Navigate to "All Reservations" (admin only)
2. Filter by date to see all reservations
3. You can see which tables are booked at what times
4. Update reservation status if needed

---

## Browser Console Debugging

Open browser console (F12) to see:
- API requests and responses
- Detailed error messages
- Network activity

### Example Console Output (Success):
```javascript
POST /api/reservations 201 Created
{
  success: true,
  message: "Reservation confirmed for Table 3",
  reservation: {
    tableNumber: 3,
    tableCapacity: 4,
    reservationDate: "2026-01-15",
    startTime: "19:00",
    endTime: "21:00",
    numberOfGuests: 4
  }
}
```

### Example Console Output (Error):
```javascript
POST /api/reservations 400 Bad Request
{
  message: "No tables available at the selected time",
  details: "All tables that can seat 4 guests are already reserved between 19:00 and 21:00.",
  suggestions: "Available times: 18:00, 20:00, 21:00"
}
```

---

## Common Issues & Solutions

### Issue: "Failed to create reservation"
**Solution:** Check backend console for detailed error logs

### Issue: No alternative times suggested
**Solution:** All time slots are booked - try a different date

### Issue: Validation passes but reservation fails
**Solution:** Check database connection and ensure tables are seeded

### Issue: Can't see error details in toast
**Solution:** Error toast duration is 6 seconds - watch carefully or check browser console

---

## Database Verification (Optional)

Using MongoDB Compass or CLI:

### Check Tables:
```javascript
db.tables.find()
```

Expected: 6 tables with capacities 2, 2, 4, 4, 6, 8

### Check Reservations:
```javascript
db.reservations.find({ status: 'active' })
```

Shows all active reservations

### Check for Overlaps (Manual):
```javascript
db.reservations.find({
  tableId: ObjectId("..."),
  reservationDate: "2026-01-15",
  status: "active"
})
```

---

## Next Steps

After testing, you can:
1. ✅ Verify all validation scenarios work correctly
2. ✅ Check error messages are clear and helpful
3. ✅ Confirm alternative time suggestions appear
4. ✅ Test with different party sizes
5. ✅ Try edge cases (midnight crossing, same user multiple bookings)

---

## Need Help?

- Check `IMPLEMENTATION_SUMMARY.md` for technical details
- Check `VALIDATION_TESTS.md` for comprehensive test scenarios
- Run `node testReservations.js` for automated testing
- Check backend console for detailed error logs
