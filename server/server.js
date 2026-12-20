const express = require("express");
const cors = require("cors");
require("dotenv").config();

const enquiryRoutes = require("./routes/enquiryRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const followUpRoutes = require("./routes/followUpRoutes");

const app = express();

const PORT = process.env.PORT || 3000;

// MIDDLEWARE
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Institute Manager Backend is running.",
  });
});

// API ROUTES
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/follow-ups", followUpRoutes);

// START SERVER
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
