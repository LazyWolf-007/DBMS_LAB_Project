const Product = require('../models/productModel');

// @desc    Create a new product (Admin)
// @route   POST /api/products
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock_quantity, brand, type, image } = req.body;
    const product = new Product({
      name,
      description,
      price,
      stock_quantity,
      brand,
      type,
      image,
      user: req.user._id, // Assumes admin user is creating
    });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
};

// @desc    Get all products with filtering
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const keyword = req.query.keyword ? { name: { $regex: req.query.keyword, $options: 'i' } } : {};
    const brandFilter = req.query.brand && req.query.brand !== 'All Brands' ? { brand: req.query.brand } : {};
    const typeFilter = req.query.type && req.query.type !== 'All Types' ? { type: req.query.type } : {};
    
    const products = await Product.find({ ...keyword, ...brandFilter, ...typeFilter });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products' });
  }
};

// @desc    Get a single product by ID
// @route   GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const { name, description, price, stock_quantity, brand, type, image } = req.body;
    const product = await Product.findById(req.params.id);
    if (product) {
      product.name = name || product.name;
      product.description = description || product.description;
      product.price = price ?? product.price;
      product.stock_quantity = stock_quantity ?? product.stock_quantity;
      product.brand = brand || product.brand;
      product.type = type || product.type;
      product.image = image || product.image;
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      await product.deleteOne();
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get unique brands and types for filters
// @route   GET /api/products/filters
const getProductFilters = async (req, res) => {
    try {
        const brands = await Product.distinct('brand');
        const types = await Product.distinct('type');
        res.json({ brands, types });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  getProductFilters,
};

