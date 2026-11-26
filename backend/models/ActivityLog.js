
const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: String,
      enum: [
        "TICKET_CREATED",
        "TICKET_UPDATED",
        "STATUS_CHANGED",
        "COMMENT_ADDED",
        "TICKET_RESOLVED",
      ],
      required: true,
    },
    details: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
