// backend/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { loginAdmin, getDashboardStats } = require('../controllers/adminController.js');
const { protect, admin } = require('../middleware/authMiddleware.js');

router.post('/login', loginAdmin);
router.get('/stats', protect, admin, getDashboardStats);

module.exports = router;