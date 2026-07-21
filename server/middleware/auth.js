// middleware/auth.js
// -----------------------------------------------------
// Simple JWT-based auth middleware.
// Any route that needs a logged-in user can use `protect`.
// Any route that needs an admin can use `adminOnly` (after `protect`).
// -----------------------------------------------------

const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization; // "Bearer <token>"

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "leave_management_super_secret_key");
    req.user = decoded; // { employeeId, isAdmin }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

module.exports = { protect, adminOnly };
