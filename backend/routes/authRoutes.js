const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { updatePreferences, updatePassword } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/preferences', protect, updatePreferences);
router.put('/update-password', protect, updatePassword);

module.exports = router;
