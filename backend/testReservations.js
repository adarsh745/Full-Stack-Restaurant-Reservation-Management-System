// Test script to verify reservation validation
// Run this with: node testReservations.js

const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// You'll need to replace this with a valid JWT token from a logged-in user
const AUTH_TOKEN = 'YOUR_JWT_TOKEN_HERE';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
  }
});

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testReservation(testName, data, shouldSucceed = false) {
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`Testing: ${testName}`, 'blue');
  log(`${'='.repeat(60)}`, 'blue');
  
  try {
    const response = await api.post('/reservations', data);
    
    if (shouldSucceed) {
      log('✅ SUCCESS (Expected)', 'green');
      log(`Message: ${response.data.message}`, 'green');
      if (response.data.reservation) {
        log(`Table: ${response.data.reservation.tableNumber}`, 'green');
        log(`Capacity: ${response.data.reservation.tableCapacity}`, 'green');
      }
      return response.data;
    } else {
      log('❌ UNEXPECTED SUCCESS (Should have failed)', 'red');
      return null;
    }
  } catch (error) {
    if (!shouldSucceed) {
      log('✅ FAILED AS EXPECTED', 'green');
      const errorData = error.response?.data;
      log(`Error: ${errorData?.message}`, 'yellow');
      if (errorData?.details) {
        log(`Details: ${errorData.details}`, 'yellow');
      }
      if (errorData?.suggestions) {
        log(`Suggestions: ${errorData.suggestions}`, 'yellow');
      }
      return errorData;
    } else {
      log('❌ UNEXPECTED FAILURE (Should have succeeded)', 'red');
      log(`Error: ${error.response?.data?.message || error.message}`, 'red');
      return null;
    }
  }
}

async function runTests() {
  log('\n🧪 RESERVATION VALIDATION TEST SUITE', 'blue');
  log('====================================\n', 'blue');

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Test 1: Missing required fields
  await testReservation(
    'Missing Required Fields',
    {
      reservationDate: tomorrow,
      // Missing startTime and numberOfGuests
    },
    false
  );

  // Test 2: Invalid number of guests (too few)
  await testReservation(
    'Invalid Number of Guests (0)',
    {
      reservationDate: tomorrow,
      startTime: '19:00',
      numberOfGuests: 0
    },
    false
  );

  // Test 3: Invalid number of guests (too many)
  await testReservation(
    'Party Size Too Large (25 guests)',
    {
      reservationDate: tomorrow,
      startTime: '19:00',
      numberOfGuests: 25
    },
    false
  );

  // Test 4: Past date
  await testReservation(
    'Past Date Reservation',
    {
      reservationDate: yesterday,
      startTime: '19:00',
      numberOfGuests: 2
    },
    false
  );

  // Test 5: Valid reservation
  const reservation1 = await testReservation(
    'Valid Reservation (2 guests at 19:00)',
    {
      reservationDate: tomorrow,
      startTime: '19:00',
      numberOfGuests: 2
    },
    true
  );

  // Test 6: Double booking - exact same time
  await testReservation(
    'Double Booking - Same Time',
    {
      reservationDate: tomorrow,
      startTime: '19:00',
      numberOfGuests: 2
    },
    false // Should fail if only one table for 2 people, or succeed if multiple tables
  );

  // Test 7: Overlapping time (partial overlap)
  await testReservation(
    'Overlapping Time (20:00-22:00 overlaps with 19:00-21:00)',
    {
      reservationDate: tomorrow,
      startTime: '20:00',
      numberOfGuests: 2
    },
    false // Should fail if same table, succeed if different table available
  );

  // Test 8: Sequential booking (no overlap)
  await testReservation(
    'Sequential Booking (21:00-23:00, after 19:00-21:00)',
    {
      reservationDate: tomorrow,
      startTime: '21:00',
      numberOfGuests: 2
    },
    true // Should succeed - no overlap
  );

  // Test 9: Different time slot
  await testReservation(
    'Different Time Slot (12:00)',
    {
      reservationDate: tomorrow,
      startTime: '12:00',
      numberOfGuests: 4
    },
    true
  );

  // Test 10: Large party
  await testReservation(
    'Large Party (8 guests)',
    {
      reservationDate: tomorrow,
      startTime: '18:00',
      numberOfGuests: 8
    },
    true // Should succeed if table with capacity >= 8 exists
  );

  log('\n✅ TEST SUITE COMPLETED', 'green');
  log('====================================\n', 'blue');
}

// Check if AUTH_TOKEN is set
if (AUTH_TOKEN === 'YOUR_JWT_TOKEN_HERE') {
  log('\n⚠️  WARNING: Please set a valid AUTH_TOKEN in the script', 'red');
  log('To get a token:', 'yellow');
  log('1. Login via the frontend or API', 'yellow');
  log('2. Copy the JWT token from localStorage or response', 'yellow');
  log('3. Replace YOUR_JWT_TOKEN_HERE with your token\n', 'yellow');
  process.exit(1);
}

// Run the tests
runTests().catch(error => {
  log(`\n❌ Test suite failed: ${error.message}`, 'red');
  process.exit(1);
});
