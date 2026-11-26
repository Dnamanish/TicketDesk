
const ActivityLog = require("../models/ActivityLog");
const Ticket = require("../models/Ticket");

const getTicketActivity = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const isOwner =
      ticket.createdBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const activities = await ActivityLog.find({
      ticket: ticket._id,
    })
      .populate("user", "name role")
      .sort({ createdAt: -1 });

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTicketActivity };
