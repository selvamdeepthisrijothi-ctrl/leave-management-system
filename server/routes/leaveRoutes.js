// routes/leaveRoutes.js
const express = require("express");
const router = express.Router();
const {
  applyLeave,
  getLeaveHistory,
  getLeaveBalance,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  deleteLeave,
} = require("../controllers/leaveController");
const { protect, adminOnly } = require("../middleware/auth");

// Employee routes
router.post("/applyLeave", protect, applyLeave);
router.get("/leaveHistory/:employeeId", protect, getLeaveHistory);
router.get("/leaveBalance/:employeeId", protect, getLeaveBalance);

// Admin routes
router.get("/leaves", protect, adminOnly, getAllLeaves);
router.put("/approveLeave/:id", protect, adminOnly, approveLeave);
router.put("/rejectLeave/:id", protect, adminOnly, rejectLeave);
router.delete("/leave/:id", protect, adminOnly, deleteLeave);

module.exports = router;
