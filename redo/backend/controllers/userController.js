const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper function to generate a JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '5h',
  });
};

// @desc    Register a new user
// @route   POST /api/users/register
const registerUser = async (req, res) => {
  const { name, phone, address, password } = req.body;

  try {
    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the first address for the new user
    const firstAddress = { 
        name, 
        phone, 
        address, 
        pincode: '', 
        locality: '', 
        city: '', 
        state: '' 
    };

    const user = await User.create({
      name,
      phone,
      password: hashedPassword,
      shippingAddresses: [firstAddress], // Save address in the new array format
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        phone: user.phone,
        address: user.shippingAddresses[0]?.address || '',
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    res.status(400).json({ message: 'Invalid user data', error: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/users/login
const loginUser = async (req, res) => {
  const { phone, password } = req.body;
  try {
    const user = await User.findOne({ phone });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        phone: user.phone,
        address: user.shippingAddresses[0]?.address || '',
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid phone or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      
      if (req.body.address) {
          if (user.shippingAddresses.length > 0) {
              user.shippingAddresses[0].address = req.body.address;
              user.shippingAddresses[0].name = req.body.name || user.shippingAddresses[0].name;
              user.shippingAddresses[0].phone = req.body.phone || user.shippingAddresses[0].phone;
          } else {
              user.shippingAddresses.push({ name: user.name, phone: user.phone, address: req.body.address });
          }
      }

      if (req.body.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        phone: updatedUser.phone,
        address: updatedUser.shippingAddresses[0]?.address || '',
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all of a user's shipping addresses
// @route   GET /api/users/profile/addresses
const getUserAddresses = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    res.json(user.shippingAddresses);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Add a new shipping address for a user
// @route   POST /api/users/profile/addresses
const addUserAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.shippingAddresses.push(req.body);
    const updatedUser = await user.save();
    res.status(201).json(updatedUser.shippingAddresses);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Update a specific shipping address for a user
// @route   PUT /api/users/profile/addresses/:addressId
const updateUserAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      const address = user.shippingAddresses.id(req.params.addressId);
      if (address) {
        address.set(req.body);
        await user.save();
        res.json(user.shippingAddresses);
      } else {
        res.status(404).json({ message: 'Address not found' });
      }
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { 
  registerUser, 
  loginUser, 
  getUserProfile,
  updateUserProfile, 
  getUserAddresses, 
  addUserAddress,
  updateUserAddress
};

