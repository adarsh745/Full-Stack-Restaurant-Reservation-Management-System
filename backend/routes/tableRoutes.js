const express = require('express');
const router = express.Router();
const { getTables, createTable, deleteTable } = require('../controllers/tableController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(protect, admin, getTables)
  .post(protect, admin, createTable);

router.route('/:id')
  .delete(protect, admin, deleteTable);

module.exports = router;
