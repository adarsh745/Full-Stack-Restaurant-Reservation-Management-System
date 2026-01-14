const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Table = require('./models/Table');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const tables = [
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 4 },
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 6 },
  { tableNumber: 6, capacity: 8 },
];

const seedData = async () => {
  try {
    await Table.deleteMany();
    await Table.insertMany(tables);
    console.log('Tables Seeded Successfully');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
