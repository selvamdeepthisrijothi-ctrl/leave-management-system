// models/Leave.js
// -----------------------------------------------------
// Defines the shape of a "Leave" document in MongoDB.
// Each leave application references the employee who applied.
// -----------------------------------------------------

const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true }, // e.g. EMP001
    employeeName: { type: String, required: true },
    department: { type: String, required: true },

    leaveType: {
      type: String,
      enum: ["Casual Leave", "Medical Leave"],
      required: true,
    },

    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    numberOfDays: { type: Number, required: true },
    reason: { type: String, required: true },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true } // gives us createdAt automatically
);

module.exports = mongoose.model("Leave", leaveSchema);
