const express = require("express");
const router = express.Router();

const { addFollowUp } = require("../controllers/followUpController");

// ADD FOLLOW-UP
router.post("/", addFollowUp);

module.exports = router;
