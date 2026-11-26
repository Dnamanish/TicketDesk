const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({ ticket, user, event, details }) => {
  try {
    await ActivityLog.create({
      ticket,
      user,
      event,
      details,
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

module.exports = logActivity;