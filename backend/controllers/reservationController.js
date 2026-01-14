const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// Helper function to check for overlaps
const isOverlapping = (start1, end1, start2, end2) => {
  return (start1 < end2 && start2 < end1);
};

// @desc    Create a new reservation
// @route   POST /api/reservations
// @access  Private
exports.createReservation = async (req, res) => {
  const { reservationDate, startTime, numberOfGuests, tableId } = req.body;
  
  try {
    // === VALIDATION 1: Input Validation ===
    if (!reservationDate || !startTime || !numberOfGuests) {
      return res.status(400).json({ 
        message: 'Missing required fields',
        details: 'Please provide reservation date, start time, and number of guests'
      });
    }

    // Validate number of guests
    if (numberOfGuests < 1) {
      return res.status(400).json({ 
        message: 'Invalid number of guests',
        details: 'Number of guests must be at least 1'
      });
    }

    if (numberOfGuests > 20) {
      return res.status(400).json({ 
        message: 'Party size too large',
        details: 'Maximum party size is 20 guests. Please contact us directly for larger groups.'
      });
    }

    // Validate date format and ensure it's not in the past
    const reservationDateObj = new Date(reservationDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (isNaN(reservationDateObj.getTime())) {
      return res.status(400).json({ 
        message: 'Invalid date format',
        details: 'Please provide a valid date in YYYY-MM-DD format'
      });
    }

    if (reservationDateObj < today) {
      return res.status(400).json({ 
        message: 'Invalid reservation date',
        details: 'Cannot make reservations for past dates'
      });
    }

    // Validate time format
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime)) {
      return res.status(400).json({ 
        message: 'Invalid time format',
        details: 'Please provide time in HH:mm format (e.g., 14:30)'
      });
    }

    // Calculate end time (2 hour duration)
    const startParts = startTime.split(':');
    let endHour = parseInt(startParts[0]) + 2;
    const endMinutes = startParts[1];
    
    // Handle day overflow (e.g., 23:00 + 2 hours = 01:00 next day)
    if (endHour >= 24) {
      endHour = endHour - 24;
    }
    
    const endTime = `${endHour < 10 ? '0' + endHour : endHour}:${endMinutes}`;

    // === VALIDATION 2: Find Suitable Tables ===
    const suitableTables = await Table.find({ 
      capacity: { $gte: numberOfGuests },
      status: { $in: ['available', 'occupied'] } // Exclude maintained tables
    }).sort({ capacity: 1 }); // Sort by capacity to find smallest suitable table

    if (suitableTables.length === 0) {
      return res.status(400).json({ 
        message: 'No tables available for your party size',
        details: `We don't have any tables that can accommodate ${numberOfGuests} guests. Our largest table seats ${await Table.findOne().sort('-capacity').then(t => t?.capacity || 0)} people.`
      });
    }

    // === VALIDATION 3: Check Table Availability (Prevent Double Booking) ===
    let selectedTable = null;
    const conflictingReservations = [];

    for (const table of suitableTables) {
      // Find all active reservations for this table on the requested date
      const existingReservations = await Reservation.find({
        tableId: table._id,
        reservationDate,
        status: 'active',
      });

      // Check for time overlaps
      const hasConflict = existingReservations.some(reservation => {
        const conflict = isOverlapping(startTime, endTime, reservation.startTime, reservation.endTime);
        if (conflict) {
          conflictingReservations.push({
            tableNumber: table.tableNumber,
            conflictTime: `${reservation.startTime} - ${reservation.endTime}`
          });
        }
        return conflict;
      });

      if (!hasConflict) {
        selectedTable = table;
        break; // Found an available table
      }
    }

    // === VALIDATION 4: No Available Tables ===
    if (!selectedTable) {
      const alternativeTimes = await findAlternativeTimes(reservationDate, numberOfGuests, startTime);
      
      return res.status(400).json({ 
        message: 'No tables available at the selected time',
        details: `All tables that can seat ${numberOfGuests} guests are already reserved between ${startTime} and ${endTime}.`,
        suggestions: alternativeTimes.length > 0 
          ? `Available times: ${alternativeTimes.join(', ')}`
          : 'Please try a different date or time slot.'
      });
    }

    // === VALIDATION 5: Verify Table Capacity One More Time ===
    if (selectedTable.capacity < numberOfGuests) {
      return res.status(400).json({ 
        message: 'Insufficient seating capacity',
        details: `Table ${selectedTable.tableNumber} can only seat ${selectedTable.capacity} guests, but you requested ${numberOfGuests} seats.`
      });
    }

    // === CREATE RESERVATION ===
    const reservation = await Reservation.create({
      userId: req.user._id,
      tableId: selectedTable._id,
      reservationDate,
      startTime,
      endTime,
      numberOfGuests,
    });

    // Populate table details for response
    await reservation.populate('tableId', 'tableNumber capacity');

    res.status(201).json({
      success: true,
      message: `Reservation confirmed for Table ${selectedTable.tableNumber}`,
      reservation: {
        ...reservation.toObject(),
        tableNumber: selectedTable.tableNumber,
        tableCapacity: selectedTable.capacity
      }
    });

  } catch (error) {
    console.error('Reservation creation error:', error);
    res.status(500).json({ 
      message: 'Failed to create reservation',
      details: error.message 
    });
  }
};

// Helper function to find alternative available time slots
const findAlternativeTimes = async (date, guests, requestedTime) => {
  const alternatives = [];
  const timeSlots = ['11:00', '12:00', '13:00', '14:00', '15:00', '18:00', '19:00', '20:00', '21:00'];
  
  try {
    for (const slot of timeSlots) {
      if (slot === requestedTime) continue; // Skip the requested time
      
      const startParts = slot.split(':');
      let endHour = parseInt(startParts[0]) + 2;
      const endTime = `${endHour < 10 ? '0' + endHour : endHour}:${startParts[1]}`;
      
      const tables = await Table.find({ 
        capacity: { $gte: guests },
        status: { $in: ['available', 'occupied'] }
      });
      
      for (const table of tables) {
        const existingReservations = await Reservation.find({
          tableId: table._id,
          reservationDate: date,
          status: 'active',
        });
        
        const hasConflict = existingReservations.some(res => 
          isOverlapping(slot, endTime, res.startTime, res.endTime)
        );
        
        if (!hasConflict) {
          alternatives.push(slot);
          break; // Found availability for this time slot
        }
      }
      
      if (alternatives.length >= 3) break; // Limit to 3 suggestions
    }
  } catch (error) {
    console.error('Error finding alternatives:', error);
  }
  
  return alternatives;
};

// @desc    Get logged in user reservations
// @route   GET /api/reservations/my
// @access  Private
exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user._id })
      .populate('tableId', 'tableNumber capacity')
      .sort('-reservationDate');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reservations (Admin)
// @route   GET /api/reservations
// @access  Private/Admin
exports.getAllReservations = async (req, res) => {
  const { date } = req.query;
  const filter = {};
  if (date) {
    filter.reservationDate = date;
  }

  try {
    const reservations = await Reservation.find(filter)
      .populate('userId', 'name email')
      .populate('tableId', 'tableNumber capacity')
      .sort('-reservationDate');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update reservation status (Admin)
// @route   PUT /api/reservations/:id
// @access  Private/Admin
exports.updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      reservation.status = req.body.status || reservation.status;
      const updatedReservation = await reservation.save();
      res.json(updatedReservation);
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel/Delete reservation
// @route   DELETE /api/reservations/:id
// @access  Private
exports.deleteReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      // Check if it belongs to user or if user is admin
      if (reservation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(401).json({ message: 'Not authorized' });
      }

      reservation.status = 'cancelled';
      await reservation.save();
      res.json({ message: 'Reservation cancelled' });
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
