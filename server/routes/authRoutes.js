const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  listAdmins,
  changePassword,
  resetAdminPassword,
} = require("../controllers/authController");

const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,

  // Never rate-limit CORS preflight requests.
  skip: (req) => req.method === "OPTIONS",

  message: {
    success: false,
    message: "Too many login attempts. Try again after 15 minutes.",
  },
});

router.post("/login", loginLimiter, login);

// All routes below require authentication.
router.use(authenticateToken);

router.get("/admins", listAdmins);
router.put("/change-password", changePassword);
router.put("/reset-password", resetAdminPassword);

module.exports = router;
