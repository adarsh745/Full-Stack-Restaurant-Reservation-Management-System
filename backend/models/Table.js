const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: [true, 'Please provide a table number'],
    unique: true,
  },
  capacity: {
    type: Number,
    required: [true, 'Please provide seating capacity'],
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintained'],
    default: 'available',
  }
});

module.exports = mongoose.model('Table', tableSchema);
