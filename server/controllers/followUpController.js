const { callGoogleScript } = require("../services/googleSheetsService");

// ADD FOLLOW-UP
async function addFollowUp(req, res) {
  try {
    const result = await callGoogleScript("addFollowUp", req.body);

    res.status(201).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = {
  addFollowUp,
};
