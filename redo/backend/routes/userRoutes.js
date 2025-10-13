// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile, // Make sure this is included
  updateUserProfile,
  getUserAddresses,
  addUserAddress,
  updateUserAddress
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes for a user's own profile
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// Protected routes for managing a user's addresses
router.route('/profile/addresses')
  .get(protect, getUserAddresses)
  .post(protect, addUserAddress);

// Protected route for updating a specific address
router.route('/profile/addresses/:addressId').put(protect, updateUserAddress);

module.exports = router;