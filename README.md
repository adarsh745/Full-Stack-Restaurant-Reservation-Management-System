# TableHarmony - Restaurant Reservation Management System

A production-ready MERN stack application for managing restaurant table bookings with comprehensive validation, intelligent error handling, and a modern SaaS-style UI.

## 🚀 Key Features

### ✅ Advanced Validation System
- **Double Booking Prevention**: Comprehensive time overlap detection prevents conflicting reservations
- **Capacity Validation**: Ensures tables have adequate seating for party size
- **Clear Error Messages**: Detailed, actionable feedback for all validation failures
- **Alternative Suggestions**: Automatically suggests available time slots when requested time is unavailable
- **Input Validation**: Multi-layer validation at schema and application levels

### 🎯 Smart Table Assignment
- **Auto Assignment**: Automatically assigns the smallest available table that fits the guest count
- **Multi-Table Support**: Seamlessly handles multiple tables for same party size
- **Status Filtering**: Excludes maintained tables from availability checks
- **Optimized Queries**: Database indexes for lightning-fast availability checks

### 👥 Role-Based Access Control
- **Customer Dashboard**: View, create, and manage personal reservations
- **Admin Dashboard**: Comprehensive reservation management and analytics
- **Secure Authentication**: JWT-based auth with bcrypt password hashing

### 🎨 Premium UI/UX
- **Responsive Design**: Beautiful interface built with Tailwind CSS
- **Modern Typography**: Inter font for professional appearance
- **Interactive Elements**: Smooth animations with Framer Motion
- **Toast Notifications**: Rich error and success messages with details

## 🛠 Tech Stack

- **Frontend**: React.js, React Router, Axios, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose (with optimized indexes)
- **Auth**: JWT (JSON Web Tokens) with bcrypt password hashing

## ⚙️ Setup Instructions

### Backend
1. Navigate to the `backend` folder
2. Create a `.env` file (see `.env.example` or use the provided DB URI)
3. Run `npm install` to install dependencies
4. Run `node seed.js` to initialize the tables
5. Run `nodemon server.js` to start the server (runs on port 5000)

### Frontend
1. Navigate to the `frontend` folder
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start the client application
4. Open `http://localhost:5173` in your browser

## 🧪 Testing the Validation System

### Quick Start
See **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** for step-by-step testing instructions.

### Automated Tests
```bash
cd backend
# Update AUTH_TOKEN in testReservations.js first
node testReservations.js
```

### Manual Test Scenarios
See **[VALIDATION_TESTS.md](./VALIDATION_TESTS.md)** for comprehensive test cases.

## 📚 Documentation

- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Detailed technical documentation
- **[VALIDATION_FLOW.md](./VALIDATION_FLOW.md)** - Visual flow diagrams and algorithms
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - User-friendly testing instructions
- **[VALIDATION_TESTS.md](./VALIDATION_TESTS.md)** - Complete test scenarios

## 🧠 Validation Logic Overview

### 5-Layer Validation System

1. **Input Validation**
   - Required fields check
   - Guest count range (1-20)
   - Date/time format validation
   - Past date prevention

2. **Capacity Check**
   - Find tables with adequate seating
   - Exclude maintained tables
   - Sort by capacity for optimal assignment

3. **Double Booking Prevention**
   - Query active reservations for date
   - Check time overlaps using mathematical comparison
   - Try all suitable tables until finding available one

4. **Alternative Suggestions**
   - Search predefined time slots
   - Return up to 3 available alternatives
   - Help users quickly find available times

5. **Final Verification**
   - Double-check capacity before creation
   - Prevent edge cases

### Time Overlap Detection

```javascript
isOverlapping(start1, end1, start2, end2) {
  return (start1 < end2 && start2 < end1);
}
```

This catches:
- ✅ Exact overlaps (same time)
- ✅ Partial overlaps (start or end within existing)
- ✅ Contained overlaps (new within existing)
- ✅ Allows sequential bookings (end1 == start2)

### Error Message Examples

**Capacity Issue:**
```json
{
  "message": "No tables available for your party size",
  "details": "We don't have any tables that can accommodate 12 guests. Our largest table seats 8 people."
}
```

**Double Booking:**
```json
{
  "message": "No tables available at the selected time",
  "details": "All tables that can seat 4 guests are already reserved between 19:00 and 21:00.",
  "suggestions": "Available times: 18:00, 20:00, 21:00"
}
```

## 🔒 RBAC (Role Based Access Control)

- **User**: Register, login, view own bookings, create reservations, cancel bookings
- **Admin**: Manage all reservations, filter by date, view analytics, manage tables

## 📊 Database Schema

### Tables Collection
```javascript
{
  tableNumber: Number,    // Unique identifier
  capacity: Number,       // Maximum seats
  status: String         // 'available', 'occupied', 'maintained'
}
```

### Reservations Collection
```javascript
{
  userId: ObjectId,           // Reference to User
  tableId: ObjectId,          // Reference to Table
  reservationDate: String,    // YYYY-MM-DD
  startTime: String,          // HH:mm
  endTime: String,            // HH:mm (auto-calculated: start + 2 hours)
  numberOfGuests: Number,     // 1-20
  status: String,             // 'active' or 'cancelled'
  createdAt: Date
}
```

**Indexes:**
- `{ tableId: 1, reservationDate: 1, status: 1 }` - Optimizes availability checks
- `{ userId: 1, reservationDate: -1 }` - Optimizes user reservation queries

## 🚧 Known Limitations & Future Improvements

### Current Limitations
- Reservation duration is fixed at 2 hours
- Maximum party size is 20 guests

### Planned Enhancements
- **Dynamic Duration**: Allow custom reservation durations
- **Email Notifications**: Booking confirmations and reminders
- **Visual Floor Map**: Interactive table selection
- **Waitlist System**: Queue for fully booked time slots
- **Real-time Updates**: WebSocket notifications for availability changes
- **Smart Suggestions**: ML-based time recommendations
- **Table Preferences**: Window seats, quiet areas, etc.
- **Recurring Reservations**: Weekly/monthly bookings

## 🎯 Performance Optimizations

- **Database Indexes**: O(log n) query time instead of O(n)
- **Early Returns**: Validation fails fast with clear messages
- **Limited Suggestions**: Only 3 alternatives to avoid excessive queries
- **Sorted Queries**: Smallest suitable table assigned first

## 📄 License
MIT

---

## 🙏 Acknowledgments

Built with modern web development best practices including:
- Defense in depth validation
- Clear error messaging
- Optimized database queries
- User-centric design
- Comprehensive documentation

