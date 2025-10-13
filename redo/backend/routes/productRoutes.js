const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  getProductFilters, // Import the new function
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public route to get all products (with filtering)
// and Admin route to create a product
router.route('/').get(getProducts).post(protect, admin, createProduct);

// Public route to get unique brands and types for filter dropdowns
router.route('/filters').get(getProductFilters);

// Public route to get a single product by ID
// and Admin routes to delete or update a product
router
  .route('/:id')
  .get(getProductById)
  .delete(protect, admin, deleteProduct)
  .put(protect, admin, updateProduct);

module.exports = router;
