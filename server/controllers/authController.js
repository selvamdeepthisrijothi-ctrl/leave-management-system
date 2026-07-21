// controllers/authController.js
// -----------------------------------------------------
// Handles login logic for both employees and the admin.
// -----------------------------------------------------

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");

// @route  POST /api/login
// @desc   Logs an employee (or admin) in using employeeId + password
const login = async (req, res) => {
  try {
    const { employeeId, password } = req.body;

    if (!employeeId || !password) {
      return res.status(400).json({ message: "Employee ID and password are required" });
    }

    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(401).json({ message: "Invalid employee ID or password" });
    }

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid employee ID or password" });
    }

    const token = jwt.sign(
      { employeeId: employee.employeeId, isAdmin: employee.isAdmin },
      process.env.JWT_SECRET || "leave_management_super_secret_key",
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login successful",
      token,
      employee: {
        name: employee.name,
        employeeId: employee.employeeId,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        photo: employee.photo,
        isAdmin: employee.isAdmin,
        casualLeaveTotal: employee.casualLeaveTotal,
        casualLeaveUsed: employee.casualLeaveUsed,
        medicalLeaveTotal: employee.medicalLeaveTotal,
        medicalLeaveUsed: employee.medicalLeaveUsed,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during login" });
  }
};

module.exports = { login };
