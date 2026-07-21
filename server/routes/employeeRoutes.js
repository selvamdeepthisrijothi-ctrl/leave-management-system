// routes/employeeRoutes.js
const express = require("express");
const router = express.Router();
const { getAllEmployees, updateProfile } = require("../controllers/employeeController");
const { protect, adminOnly } = require("../middleware/auth");

// GET /api/employees  (admin only)
router.get("/employees", protect, adminOnly, getAllEmployees);

// PUT /api/profile/:employeeId  (any logged-in employee)
router.put("/profile/:employeeId", protect, updateProfile);

module.exports = router;
