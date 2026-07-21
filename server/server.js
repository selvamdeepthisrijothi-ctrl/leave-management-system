// server.js
// -----------------------------------------------------
// Entry point of the backend application.
// Sets up Express, connects to MongoDB, and mounts routes.
// -----------------------------------------------------

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

// ---- Middleware ----
app.use(cors());
app.use(express.json({ limit: "5mb" })); // 5mb limit so profile photo base64 uploads work

// ---- Connect to MongoDB ----
connectDB();

// ---- API Routes ----
app.use("/api", authRoutes);
app.use("/api", leaveRoutes);
app.use("/api", employeeRoutes);

// Simple health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Leave Management API is running" });
});

// ---- Start server ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
