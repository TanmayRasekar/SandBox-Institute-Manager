const jwt = require("jsonwebtoken");
const { getAdminByUsername } = require("../services/googleSheetsService");

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // Verify that the admin still exists and their token
    // version has not changed after a password reset.
    const admin = await getAdminByUsername(decoded.username);

    if (
      !admin ||
      String(admin.adminId) !== String(decoded.adminId) ||
      Number(admin.tokenVersion || 0) !== Number(decoded.tokenVersion || 0)
    ) {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer valid. Please log in again.",
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please log in again.",
    });
  }
};

module.exports = authenticateToken;
