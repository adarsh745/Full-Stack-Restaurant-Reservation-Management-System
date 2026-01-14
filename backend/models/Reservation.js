const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  tableId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true,
  },
  reservationDate: {
    type: String, // Format YYYY-MM-DD
    required: [true, 'Please provide reservation date'],
    validate: {
      validator: function(v) {
        // Validate YYYY-MM-DD format
        return /^\d{4}-\d{2}-\d{2}$/.test(v);
      },
      message: 'Date must be in YYYY-MM-DD format'
    }
  },
  startTime: {
    type: String, // Format HH:mm
    required: [true, 'Please provide start time'],
    validate: {
      validator: function(v) {
        // Validate HH:mm format
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Time must be in HH:mm format'
    }
  },
  endTime: {
    type: String, // Format HH:mm
    required: [true, 'Please provide end time'],
    validate: {
      validator: function(v) {
        // Validate HH:mm format
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Time must be in HH:mm format'
    }
  },
  numberOfGuests: {
    type: Number,
    required: [true, 'Please provide number of guests'],
    min: [1, 'Number of guests must be at least 1'],
    max: [20, 'Maximum party size is 20 guests'],
    validate: {
      validator: Number.isInteger,
      message: 'Number of guests must be a whole number'
    }
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'cancelled'],
      message: 'Status must be either active or cancelled'
    },
    default: 'active',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for efficient lookups when checking availability
// This speeds up queries that check for overlapping reservations
reservationSchema.index({ tableId: 1, reservationDate: 1, status: 1 });

// Index for user's reservations
reservationSchema.index({ userId: 1, reservationDate: -1 });

// Virtual property to check if reservation is upcoming
reservationSchema.virtual('isUpcoming').get(function() {
  const reservationDateTime = new Date(`${this.reservationDate}T${this.startTime}`);
  return reservationDateTime > new Date() && this.status === 'active';
});

module.exports = mongoose.model('Reservation', reservationSchema);
