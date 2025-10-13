// backend/models/userModel.js
const mongoose = require('mongoose');

// Define a schema for a single address
const addressSchema = {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    pincode: { type: String }, // No longer required
    locality: { type: String }, // No longer required
    address: { type: String, required: true },
    city: { type: String }, // No longer required
    state: { type: String }, // No longer required
};

const userSchema = mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, unique: true, sparse: true },
    isAdmin: { type: Boolean, required: true, default: false },
    shippingAddresses: [addressSchema],
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;