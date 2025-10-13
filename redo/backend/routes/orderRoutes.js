const express = require('express');
const router = express.Router();
const { 
    addOrderItems, 
    getAllOrders, 
    updateOrderStatus,
    getMyOrders,
    deleteOrder 
} = require('../controllers/orderController.js');
const { protect, admin } = require('../middleware/authMiddleware.js');

// Customer Routes
router.route('/').post(protect, addOrderItems);
router.route('/myorders').get(protect, getMyOrders);

// Admin Routes
router.route('/').get(protect, admin, getAllOrders);
router.route('/:id/status').put(protect, admin, updateOrderStatus);
router.route('/:id').delete(protect, admin, deleteOrder);

module.exports = router;

