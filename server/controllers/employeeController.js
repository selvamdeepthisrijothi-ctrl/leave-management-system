// controllers/employeeController.js
// -----------------------------------------------------
// Handles employee-related actions: listing all employees
// (for admin) and updating a profile.
// -----------------------------------------------------

const Employee = require("../models/Employee");

// @route  GET /api/employees
const getAllEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { isAdmin: false };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    const employees = await Employee.find(filter).select("-password");
    res.json(employees);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching employees" });
  }
};

// @route  PUT /api/profile/:employeeId
const updateProfile = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { phone, email, photo } = req.body;

    const employee = await Employee.findOneAndUpdate(
      { employeeId },
      { $set: { phone, email, photo } },
      { new: true }
    ).select("-password");

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    res.json({ message: "Profile updated", employee });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while updating profile" });
  }
};

module.exports = { getAllEmployees, updateProfile };
