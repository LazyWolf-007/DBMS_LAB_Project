// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  console.log("connectDB function called."); // <-- CHECKPOINT 3

  try {
    console.log("Mongo URI:", process.env.MONGO_URI); // <-- CHECKPOINT 4
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected...");
  } catch (err) {
    console.error("DATABASE CONNECTION FAILED:", err.message); // <-- ERROR CHECK
    process.exit(1);
  }
};

module.exports = connectDB;