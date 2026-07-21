// config/db.js
// -----------------------------------------------------
// Handles the connection to our MongoDB database using Mongoose.
// -----------------------------------------------------

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/leave_management";
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected:", uri);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    // Stop the app if the database is not available
    process.exit(1);
  }
};

module.exports = connectDB;
