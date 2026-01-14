const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservation,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, createReservation)
  .get(protect, admin, getAllReservations);

router.get('/my', protect, getMyReservations);

router.route('/:id')
  .put(protect, admin, updateReservation)
  .delete(protect, deleteReservation);

module.exports = router;
