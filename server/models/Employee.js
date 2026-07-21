// models/Employee.js
// -----------------------------------------------------
// Defines the shape of an "Employee" document in MongoDB.
// Also includes the admin flag so the same collection can
// represent both normal employees and the admin user.
// -----------------------------------------------------

const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    employeeId: { type: String, required: true, unique: true }, // e.g. EMP001
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: "" },
    department: { type: String, required: true },
    password: { type: String, required: true }, // stored as a bcrypt hash
    photo: { type: String, default: "" }, // base64 or URL, optional

    // Leave balances (defaults match the assignment: 12 casual, 10 medical)
    casualLeaveTotal: { type: Number, default: 12 },
    casualLeaveUsed: { type: Number, default: 0 },
    medicalLeaveTotal: { type: Number, default: 10 },
    medicalLeaveUsed: { type: Number, default: 0 },

    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
