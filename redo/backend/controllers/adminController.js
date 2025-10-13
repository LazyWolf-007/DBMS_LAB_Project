// backend/controllers/adminController.js
const User = require('../models/userModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '5h' });
};

const loginAdmin = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && user.isAdmin && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ status: 'Processing' });
        const lowStockItems = await Product.find({ stock_quantity: { $lte: 10 } });

        const revenueResult = await Order.aggregate([
            { $match: { status: 'Delivered' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalPrice' }
                }
            }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

        res.json({
            totalProducts,
            totalOrders,
            totalRevenue,
            lowStockItems,
            pendingOrders
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching stats' });
    }
};

module.exports = { loginAdmin, getDashboardStats };