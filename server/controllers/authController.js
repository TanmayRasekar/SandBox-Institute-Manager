const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  getAdminByUsername,
  getAdmins,
  updateAdminPassword,
} = require("../services/googleSheetsService");

// Validate password strength
const validatePassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  if (password.length > 72) {
    throw new Error("Password cannot exceed 72 characters.");
  }

  return password;
};

// ======================================================
// ADMIN LOGIN
// ======================================================

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT configuration is missing.");
    }

    const admin = await getAdminByUsername(username);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const token = jwt.sign(
      {
        adminId: admin.adminId,
        username: admin.username,
        role: "admin",
        tokenVersion: Number(admin.tokenVersion || 0),
      },
      jwtSecret,
      { expiresIn: "8h" },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      admin: {
        adminId: admin.adminId,
        username: admin.username,
      },
      expiresIn: 28800,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process login.",
    });
  }
};

// ======================================================
// GET ADMIN LIST
// ======================================================

const listAdmins = async (req, res) => {
  try {
    const admins = await getAdmins();

    return res.json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error("Get admins error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin accounts.",
    });
  }
};

// ======================================================
// CHANGE OWN PASSWORD
// ======================================================

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new passwords are required.",
      });
    }

    validatePassword(newPassword);

    const admin = await getAdminByUsername(req.user.username);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    const matches = await bcrypt.compare(currentPassword, admin.passwordHash);

    if (!matches) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await updateAdminPassword(admin.adminId, passwordHash);

    return res.json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to change password.",
    });
  }
};

// ======================================================
// RESET ANOTHER ADMIN'S PASSWORD
// ======================================================

const resetAdminPassword = async (req, res) => {
  try {
    const { currentPassword, targetAdminId, newPassword } = req.body;

    if (!currentPassword || !targetAdminId || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    validatePassword(newPassword);

    // Verify the logged-in administrator
    const actingAdmin = await getAdminByUsername(req.user.username);

    if (!actingAdmin) {
      return res.status(401).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    const matches = await bcrypt.compare(
      currentPassword,
      actingAdmin.passwordHash,
    );

    if (!matches) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Prevent resetting your own password through this endpoint
    if (String(targetAdminId) === String(actingAdmin.adminId)) {
      return res.status(400).json({
        success: false,
        message: "Use Change Password to update your own password.",
      });
    }

    const admins = await getAdmins();

    const targetAdmin = admins.find(
      (admin) => String(admin.adminId) === String(targetAdminId),
    );

    if (!targetAdmin || !targetAdmin.isActive) {
      return res.status(404).json({
        success: false,
        message: "Target admin account not found or inactive.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await updateAdminPassword(targetAdmin.adminId, passwordHash);

    return res.json({
      success: true,
      message: "Admin password reset successfully.",
    });
  } catch (error) {
    console.error("Admin password reset error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to reset admin password.",
    });
  }
};

module.exports = {
  login,
  listAdmins,
  changePassword,
  resetAdminPassword,
};
