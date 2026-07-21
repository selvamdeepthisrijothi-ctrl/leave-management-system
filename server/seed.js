// seed.js
// -----------------------------------------------------
// Run this once with `npm run seed` to create a demo
// admin account and a few demo employees so you can log
// in and test the app immediately.
// -----------------------------------------------------

require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Employee = require("./models/Employee");
const Leave = require("./models/Leave");

const seed = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await Employee.deleteMany({});
  await Leave.deleteMany({});

  const hashedAdminPassword = await bcrypt.hash("admin123", 10);
  const hashedEmpPassword = await bcrypt.hash("emp123", 10);

  console.log("Creating admin account...");
  await Employee.create({
    name: "System Admin",
    employeeId: "ADMIN001",
    email: "admin@company.com",
    phone: "9999999999",
    department: "Administration",
    password: hashedAdminPassword,
    isAdmin: true,
    casualLeaveTotal: 0,
    medicalLeaveTotal: 0,
  });

  console.log("Creating demo employees...");
  await Employee.create([
    {
      name: "Deepak Kumar",
      employeeId: "EMP001",
      email: "deepak@company.com",
      phone: "9876543210",
      department: "Engineering",
      password: hashedEmpPassword,
    },
    {
      name: "Anita Sharma",
      employeeId: "EMP002",
      email: "anita@company.com",
      phone: "9876543211",
      department: "Human Resources",
      password: hashedEmpPassword,
    },
  ]);

  console.log("✅ Seed complete!");
  console.log("Admin login   -> Employee ID: ADMIN001  |  Password: admin123");
  console.log("Employee login-> Employee ID: EMP001     |  Password: emp123");

  mongoose.connection.close();
};

seed();
