# Reservation Validation Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     USER SUBMITS RESERVATION                        │
│                  (Date, Time, Number of Guests)                     │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    VALIDATION LAYER 1                               │
│                    INPUT VALIDATION                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ✓ All required fields present?                                    │
│  ✓ Number of guests: 1-20?                                         │
│  ✓ Date format: YYYY-MM-DD?                                        │
│  ✓ Date not in the past?                                           │
│  ✓ Time format: HH:mm?                                             │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                        ❌ FAIL  │  ✅ PASS
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
        ┌───────────────────┐    ┌─────────────────────────────────┐
        │  RETURN ERROR:    │    │   VALIDATION LAYER 2            │
        │  - Missing fields │    │   TABLE CAPACITY CHECK          │
        │  - Invalid range  │    ├─────────────────────────────────┤
        │  - Invalid format │    │  Find tables where:             │
        │  - Past date      │    │  • capacity >= numberOfGuests   │
        └───────────────────┘    │  • status != 'maintained'       │
                                 │  Sort by capacity (ascending)   │
                                 └────────────┬────────────────────┘
                                              │
                                     ❌ FAIL  │  ✅ PASS
                                 ┌────────────┴────────────┐
                                 │                         │
                                 ▼                         ▼
                    ┌────────────────────┐    ┌─────────────────────────────────┐
                    │  RETURN ERROR:     │    │   VALIDATION LAYER 3            │
                    │  No tables large   │    │   DOUBLE BOOKING CHECK          │
                    │  enough for party  │    ├─────────────────────────────────┤
                    │  (Show max size)   │    │  For each suitable table:       │
                    └────────────────────┘    │  1. Get active reservations     │
                                              │     for same date               │
                                              │  2. Check time overlaps         │
                                              │  3. If no overlap, SELECT       │
                                              └────────────┬────────────────────┘
                                                           │
                                                  ❌ FAIL  │  ✅ PASS
                                              ┌────────────┴────────────┐
                                              │                         │
                                              ▼                         ▼
                                 ┌────────────────────┐    ┌─────────────────────────────────┐
                                 │  VALIDATION LAYER 4│    │   VALIDATION LAYER 5            │
                                 │  FIND ALTERNATIVES │    │   FINAL CAPACITY CHECK          │
                                 ├────────────────────┤    ├─────────────────────────────────┤
                                 │  Search time slots:│    │  Verify selected table:         │
                                 │  11:00, 12:00, ... │    │  capacity >= numberOfGuests     │
                                 │  Return up to 3    │    └────────────┬────────────────────┘
                                 │  available times   │                 │
                                 └────────┬───────────┘        ❌ FAIL  │  ✅ PASS
                                          │                ┌────────────┴────────────┐
                                          ▼                │                         │
                                 ┌────────────────────┐   ▼                         ▼
                                 │  RETURN ERROR:     │  ┌────────────────┐  ┌─────────────────┐
                                 │  No tables at time │  │ RETURN ERROR:  │  │ CREATE          │
                                 │  + Suggestions     │  │ Capacity issue │  │ RESERVATION     │
                                 └────────────────────┘  └────────────────┘  └────────┬────────┘
                                                                                       │
                                                                                       ▼
                                                                          ┌─────────────────────┐
                                                                          │  RETURN SUCCESS:    │
                                                                          │  - Table number     │
                                                                          │  - Confirmation msg │
                                                                          │  - Full details     │
                                                                          └─────────────────────┘
```

## Time Overlap Detection Logic

```
Reservation A: [start1 ─────────── end1]
Reservation B:         [start2 ─────────── end2]

OVERLAP if: start1 < end2 AND start2 < end1
```

### Examples:

#### ✅ NO OVERLAP - Sequential
```
Existing: [19:00 ─────── 21:00]
New:                      [21:00 ─────── 23:00]
Result: ALLOWED (end1 == start2)
```

#### ❌ OVERLAP - Exact Same Time
```
Existing: [19:00 ─────────── 21:00]
New:      [19:00 ─────────── 21:00]
Result: BLOCKED
```

#### ❌ OVERLAP - Partial (Start)
```
Existing: [19:00 ─────────── 21:00]
New:              [20:00 ─────────── 22:00]
Result: BLOCKED (overlaps last hour)
```

#### ❌ OVERLAP - Partial (End)
```
Existing:         [19:00 ─────────── 21:00]
New:      [18:00 ─────────── 20:00]
Result: BLOCKED (overlaps first hour)
```

#### ❌ OVERLAP - Contained
```
Existing: [18:00 ─────────────────── 22:00]
New:              [19:00 ─── 21:00]
Result: BLOCKED (completely within)
```

## Multi-Table Assignment Flow

```
Request: 4 guests at 19:00

Available Tables:
┌─────────┬──────────┬────────────┐
│ Table # │ Capacity │ Status     │
├─────────┼──────────┼────────────┤
│    1    │    2     │ Available  │ ← Skip (too small)
│    2    │    2     │ Available  │ ← Skip (too small)
│    3    │    4     │ Available  │ ← Check this
│    4    │    4     │ Available  │ ← Check if 3 busy
│    5    │    6     │ Available  │ ← Check if 3,4 busy
│    6    │    8     │ Maintained │ ← Skip (maintained)
└─────────┴──────────┴────────────┘

Step 1: Filter capacity >= 4 → [3, 4, 5]
Step 2: Exclude maintained → [3, 4, 5]
Step 3: Sort by capacity → [3, 4, 5] (already sorted)
Step 4: Check Table 3 for conflicts
        - If free → Assign Table 3 ✅
        - If busy → Check Table 4
Step 5: Check Table 4 for conflicts
        - If free → Assign Table 4 ✅
        - If busy → Check Table 5
Step 6: Check Table 5 for conflicts
        - If free → Assign Table 5 ✅
        - If busy → Find alternatives
```

## Error Response Structure

```
┌─────────────────────────────────────────────┐
│           ERROR RESPONSE                    │
├─────────────────────────────────────────────┤
│  {                                          │
│    "message": "Main error summary",         │ ← Always present
│    "details": "Detailed explanation",       │ ← Optional
│    "suggestions": "Alternative options"     │ ← Optional
│  }                                          │
└─────────────────────────────────────────────┘

Frontend Display:
┌─────────────────────────────────────────────┐
│  ❌ Main error summary                      │ ← Bold, large
│                                             │
│  Detailed explanation of what went wrong   │ ← Normal text
│                                             │
│  💡 Alternative options (if available)      │ ← Highlighted
└─────────────────────────────────────────────┘
```

## Success Response Structure

```
┌─────────────────────────────────────────────┐
│          SUCCESS RESPONSE                   │
├─────────────────────────────────────────────┤
│  {                                          │
│    "success": true,                         │
│    "message": "Reservation confirmed...",   │
│    "reservation": {                         │
│      "_id": "...",                          │
│      "tableNumber": 3,                      │
│      "tableCapacity": 4,                    │
│      "reservationDate": "2026-01-15",       │
│      "startTime": "19:00",                  │
│      "endTime": "21:00",                    │
│      "numberOfGuests": 4,                   │
│      "status": "active"                     │
│    }                                        │
│  }                                          │
└─────────────────────────────────────────────┘

Frontend Display:
┌─────────────────────────────────────────────┐
│  ✅ Reservation confirmed for Table 3       │
└─────────────────────────────────────────────┘
```

## Database Query Optimization

```
WITHOUT INDEX:
┌─────────────────────────────────────────────┐
│  Scan ALL reservations                      │
│  Filter by tableId, date, status            │
│  Time Complexity: O(n)                      │
│  Slow for large datasets                    │
└─────────────────────────────────────────────┘

WITH COMPOUND INDEX:
┌─────────────────────────────────────────────┐
│  Index: { tableId: 1, date: 1, status: 1 } │
│  Direct lookup in B-tree                    │
│  Time Complexity: O(log n)                  │
│  Fast even with millions of records         │
└─────────────────────────────────────────────┘

Performance Gain:
  1,000 records:   ~10x faster
 10,000 records:  ~100x faster
100,000 records: ~1000x faster
```

## Alternative Time Suggestion Algorithm

```
Input: Date, Guests, Requested Time (e.g., 19:00)

Time Slots: [11:00, 12:00, 13:00, 14:00, 15:00, 18:00, 19:00, 20:00, 21:00]

For each slot (except requested):
  1. Calculate end time (slot + 2 hours)
  2. Find tables with capacity >= guests
  3. For each table:
     a. Get active reservations for date
     b. Check for time overlaps
     c. If no overlap → Add to alternatives
     d. Break (found availability for this slot)
  4. If alternatives.length >= 3 → Stop

Return: Up to 3 alternative time slots

Example Output: "Available times: 18:00, 20:00, 21:00"
```

## Validation Summary

```
┌──────────────────────────────────────────────────────────────┐
│                    VALIDATION LAYERS                         │
├──────────────────────────────────────────────────────────────┤
│  Layer 1: Input Validation        │ Prevents: Invalid data  │
│  Layer 2: Capacity Check          │ Prevents: Overcrowding  │
│  Layer 3: Double Booking Check    │ Prevents: Conflicts     │
│  Layer 4: Alternative Suggestions │ Improves: UX            │
│  Layer 5: Final Verification      │ Prevents: Edge cases    │
└──────────────────────────────────────────────────────────────┘

Defense in Depth:
  ✓ Schema-level validation (Mongoose)
  ✓ Application-level validation (Controller)
  ✓ Frontend validation (React form)
  ✓ Database constraints (Indexes, unique fields)
```
