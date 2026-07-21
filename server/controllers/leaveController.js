// controllers/leaveController.js
// -----------------------------------------------------
// Handles everything related to leave applications:
// applying, viewing history, viewing balance, approving,
// rejecting, and deleting.
// -----------------------------------------------------

const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

// Helper: calculate number of days between two dates (inclusive)
const calculateDays = (from, to) => {
  const fromDate = new Date(from);
  const toDate = new Date(to);
  const diffTime = toDate.getTime() - fromDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
};

// @route  POST /api/applyLeave
const applyLeave = async (req, res) => {
  try {
    const { employeeId, employeeName, department, leaveType, fromDate, toDate, reason } = req.body;

    // ---- Validation ----
    if (!employeeId || !employeeName || !department || !leaveType || !fromDate || !toDate || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (new Date(toDate) < new Date(fromDate)) {
      return res.status(400).json({ message: "End date cannot be before start date" });
    }

    const numberOfDays = calculateDays(fromDate, toDate);

    // Check the employee has enough balance left
    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const remainingBalance =
      leaveType === "Casual Leave"
        ? employee.casualLeaveTotal - employee.casualLeaveUsed
        : employee.medicalLeaveTotal - employee.medicalLeaveUsed;

    if (numberOfDays > remainingBalance) {
      return res.status(400).json({
        message: `Insufficient balance. You only have ${remainingBalance} day(s) of ${leaveType} remaining.`,
      });
    }

    const leave = await Leave.create({
      employeeId,
      employeeName,
      department,
      leaveType,
      fromDate,
      toDate,
      numberOfDays,
      reason,
    });

    res.status(201).json({ message: "Leave applied successfully", leave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while applying leave" });
  }
};

// @route  GET /api/leaveHistory/:employeeId
const getLeaveHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const leaves = await Leave.find({ employeeId }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching leave history" });
  }
};

// @route  GET /api/leaveBalance/:employeeId
const getLeaveBalance = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({
      casualLeaveTotal: employee.casualLeaveTotal,
      casualLeaveUsed: employee.casualLeaveUsed,
      casualLeaveRemaining: employee.casualLeaveTotal - employee.casualLeaveUsed,
      medicalLeaveTotal: employee.medicalLeaveTotal,
      medicalLeaveUsed: employee.medicalLeaveUsed,
      medicalLeaveRemaining: employee.medicalLeaveTotal - employee.medicalLeaveUsed,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching leave balance" });
  }
};

// @route  GET /api/leaves  (admin - all leave requests)
const getAllLeaves = async (req, res) => {
  try {
    const { status, leaveType, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (leaveType) filter.leaveType = leaveType;
    if (search) {
      filter.$or = [
        { employeeName: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
    }

    const leaves = await Leave.find(filter).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching leaves" });
  }
};

// @route  PUT /api/approveLeave/:id
const approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    if (leave.status !== "Pending") {
      return res.status(400).json({ message: "Only pending leaves can be approved" });
    }

    leave.status = "Approved";
    await leave.save();

    // Deduct from the employee's balance
    const employee = await Employee.findOne({ employeeId: leave.employeeId });
    if (employee) {
      if (leave.leaveType === "Casual Leave") {
        employee.casualLeaveUsed += leave.numberOfDays;
      } else {
        employee.medicalLeaveUsed += leave.numberOfDays;
      }
      await employee.save();
    }

    res.json({ message: "Leave approved", leave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while approving leave" });
  }
};

// @route  PUT /api/rejectLeave/:id
const rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    leave.status = "Rejected";
    await leave.save();

    res.json({ message: "Leave rejected", leave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while rejecting leave" });
  }
};

// @route  DELETE /api/leave/:id
const deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    res.json({ message: "Leave deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while deleting leave" });
  }
};

module.exports = {
  applyLeave,
  getLeaveHistory,
  getLeaveBalance,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  deleteLeave,
};
