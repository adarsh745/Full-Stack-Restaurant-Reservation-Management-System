# Reservation Validation Tests

This document outlines the validation tests for the restaurant booking system to ensure:
1. ✅ No double bookings (same table at overlapping times)
2. ✅ Adequate seating capacity
3. ✅ Clear error messages for all validation failures

## Test Scenarios

### 1. Input Validation Tests

#### Test 1.1: Missing Required Fields
**Steps:**
1. Navigate to Create Reservation page
2. Leave date, time, or guest count empty
3. Submit the form

**Expected Result:**
- ❌ Error: "Missing required fields"
- Details: "Please provide reservation date, start time, and number of guests"

#### Test 1.2: Invalid Number of Guests (Too Few)
**Steps:**
1. Enter 0 or negative number for guests
2. Submit the form

**Expected Result:**
- ❌ Error: "Invalid number of guests"
- Details: "Number of guests must be at least 1"

#### Test 1.3: Invalid Number of Guests (Too Many)
**Steps:**
1. Enter 21 or more guests
2. Submit the form

**Expected Result:**
- ❌ Error: "Party size too large"
- Details: "Maximum party size is 20 guests. Please contact us directly for larger groups."

#### Test 1.4: Past Date
**Steps:**
1. Try to select a date in the past (should be prevented by frontend)
2. If bypassed, backend should reject

**Expected Result:**
- ❌ Error: "Invalid reservation date"
- Details: "Cannot make reservations for past dates"

---

### 2. Table Capacity Validation Tests

#### Test 2.1: No Tables Large Enough
**Steps:**
1. Request more guests than any table can accommodate
2. Example: If largest table seats 8, request 10 guests

**Expected Result:**
- ❌ Error: "No tables available for your party size"
- Details: "We don't have any tables that can accommodate X guests. Our largest table seats Y people."

#### Test 2.2: Successful Capacity Match
**Steps:**
1. Request 2 guests (should match smallest available table)
2. Submit reservation

**Expected Result:**
- ✅ Success: "Reservation confirmed for Table X"
- Table assigned should be the smallest one that fits the party

---

### 3. Double Booking Prevention Tests

#### Test 3.1: Exact Time Overlap
**Steps:**
1. Create reservation for Table 1 at 19:00-21:00 (2 hours)
2. Try to create another reservation for same date at 19:00

**Expected Result:**
- ❌ Error: "No tables available at the selected time"
- Details: "All tables that can seat X guests are already reserved between 19:00 and 21:00"
- Suggestions: "Available times: [alternative times]"

#### Test 3.2: Partial Time Overlap (Start)
**Steps:**
1. Existing reservation: 19:00-21:00
2. Try to book: 20:00-22:00 (overlaps last hour)

**Expected Result:**
- ❌ Error: "No tables available at the selected time"
- System should find alternative table or suggest different times

#### Test 3.3: Partial Time Overlap (End)
**Steps:**
1. Existing reservation: 19:00-21:00
2. Try to book: 18:00-20:00 (overlaps first hour)

**Expected Result:**
- ❌ Error: "No tables available at the selected time"
- System should find alternative table or suggest different times

#### Test 3.4: Contained Time Overlap
**Steps:**
1. Existing reservation: 18:00-22:00
2. Try to book: 19:00-21:00 (completely within existing)

**Expected Result:**
- ❌ Error: "No tables available at the selected time"
- System should find alternative table or suggest different times

#### Test 3.5: No Overlap - Sequential Bookings
**Steps:**
1. Existing reservation: 18:00-20:00
2. Try to book: 20:00-22:00 (starts when previous ends)

**Expected Result:**
- ✅ Success: Reservation should be created
- No overlap since end time equals start time

#### Test 3.6: Multiple Tables Available
**Steps:**
1. Book Table 1 for 2 guests at 19:00
2. Book another reservation for 2 guests at 19:00 (should get Table 2)

**Expected Result:**
- ✅ Success: Second reservation gets assigned to different table
- System automatically finds next available table

---

### 4. Alternative Time Suggestions

#### Test 4.1: Suggestions Provided
**Steps:**
1. Create reservations to fill all tables at 19:00
2. Try to book at 19:00

**Expected Result:**
- ❌ Error with suggestions
- Suggestions: "Available times: 18:00, 20:00, 21:00" (up to 3 alternatives)

#### Test 4.2: No Alternatives Available
**Steps:**
1. Book all tables for entire day
2. Try to make any reservation

**Expected Result:**
- ❌ Error: "No tables available at the selected time"
- Suggestions: "Please try a different date or time slot."

---

### 5. Edge Cases

#### Test 5.1: Maintained Table Status
**Steps:**
1. Set a table status to 'maintained'
2. Try to book for the number of guests that table would accommodate

**Expected Result:**
- System should skip maintained tables
- Either assign different table or show no availability

#### Test 5.2: Cancelled Reservation Slot
**Steps:**
1. Create a reservation
2. Cancel it
3. Try to book the same slot

**Expected Result:**
- ✅ Success: Cancelled reservations don't block new bookings
- Status filter ensures only 'active' reservations are checked

#### Test 5.3: Same User Multiple Reservations
**Steps:**
1. Create a reservation as User A
2. Create another reservation as same User A for different time

**Expected Result:**
- ✅ Success: Users can have multiple reservations
- No restriction on number of reservations per user

#### Test 5.4: Midnight Crossing Reservations
**Steps:**
1. Try to book at 23:00 (would end at 01:00 next day)

**Expected Result:**
- ✅ Success: System handles day overflow
- End time calculated as 01:00 (not 25:00)

---

## Manual Testing Checklist

### Setup
- [ ] Backend server running
- [ ] Frontend server running
- [ ] Database connected
- [ ] At least 3-4 tables seeded with different capacities

### Test Execution
- [ ] Test 1.1: Missing fields validation
- [ ] Test 1.2: Minimum guests validation
- [ ] Test 1.3: Maximum guests validation
- [ ] Test 1.4: Past date validation
- [ ] Test 2.1: Insufficient capacity
- [ ] Test 2.2: Successful capacity match
- [ ] Test 3.1: Exact overlap prevention
- [ ] Test 3.2: Partial overlap (start)
- [ ] Test 3.3: Partial overlap (end)
- [ ] Test 3.4: Contained overlap
- [ ] Test 3.5: Sequential bookings allowed
- [ ] Test 3.6: Multiple tables assignment
- [ ] Test 4.1: Alternative suggestions shown
- [ ] Test 4.2: No alternatives message
- [ ] Test 5.1: Maintained tables excluded
- [ ] Test 5.2: Cancelled slots available
- [ ] Test 5.3: Multiple user reservations
- [ ] Test 5.4: Midnight crossing

---

## Expected Database Indexes

The following indexes should be created automatically by Mongoose:

1. **Compound Index**: `{ tableId: 1, reservationDate: 1, status: 1 }`
   - Purpose: Optimize double-booking checks
   - Used in: Availability queries

2. **User Reservations Index**: `{ userId: 1, reservationDate: -1 }`
   - Purpose: Quickly fetch user's reservations
   - Used in: My Reservations page

---

## Error Message Examples

### ✅ Good Error Messages (Implemented)

```json
{
  "message": "No tables available at the selected time",
  "details": "All tables that can seat 4 guests are already reserved between 19:00 and 21:00.",
  "suggestions": "Available times: 18:00, 20:00, 21:00"
}
```

### ❌ Bad Error Messages (Avoided)

```json
{
  "message": "Error"
}
```

```json
{
  "message": "Validation failed"
}
```

---

## Performance Considerations

1. **Database Indexes**: Compound indexes reduce query time from O(n) to O(log n)
2. **Query Optimization**: Only fetch active reservations for the specific date
3. **Early Returns**: Validation fails fast with clear messages
4. **Limit Alternatives**: Only suggest up to 3 alternative times to avoid excessive queries

---

## Future Enhancements

1. **Real-time Availability**: WebSocket updates when tables become available
2. **Waitlist System**: Allow users to join waitlist for fully booked times
3. **Smart Suggestions**: ML-based time suggestions based on historical data
4. **Table Preferences**: Allow users to request specific table features (window seat, quiet area, etc.)
5. **Group Reservations**: Split large parties across multiple tables
