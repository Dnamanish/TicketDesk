const Ticket = require("../models/Ticket");
const ticketEvents = require("../utils/eventEmitter");

// Create ticket

const createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        message: "Title, description and category are required",
      });
    }

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority: priority || "medium",
      createdBy: req.user._id,
    });

    // Emit ticket created event
    ticketEvents.emit("ticketCreated", {
      ticket: ticket._id,
      user: req.user._id,
      details: `Ticket "${ticket.title}" was created`,
    });

    res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get tickets
const getTickets = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };

    const tickets = await Ticket.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single ticket
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    if (
      req.user.role !== "admin" &&
      ticket.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update ticket

const updateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    const previousStatus = ticket.status;

    const isAdmin = req.user.role === "admin";
    const isOwner = ticket.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (isAdmin) {
      // Admin can edit all ticket fields
      if (req.body.title !== undefined) {
        ticket.title = req.body.title;
      }

      if (req.body.description !== undefined) {
        ticket.description = req.body.description;
      }

      if (req.body.category !== undefined) {
        ticket.category = req.body.category;
      }

      if (req.body.priority !== undefined) {
        ticket.priority = req.body.priority;
      }

      if (req.body.status !== undefined) {
        ticket.status = req.body.status;
      }
    } else {
      // Normal users can only edit their own open tickets
      if (ticket.status !== "open") {
        return res.status(400).json({
          message: "Only open tickets can be edited",
        });
      }

      if (req.body.title !== undefined) {
        ticket.title = req.body.title;
      }

      if (req.body.description !== undefined) {
        ticket.description = req.body.description;
      }

      if (req.body.category !== undefined) {
        ticket.category = req.body.category;
      }

      // Ignore status and priority changes from normal users
    }

    await ticket.save();

    ticketEvents.emit("ticketUpdated", {
      ticket: ticket._id,
      user: req.user._id,
      details: "Ticket details were updated",
    });

    if (previousStatus !== ticket.status) {
      ticketEvents.emit("statusChanged", {
        ticket: ticket._id,
        user: req.user._id,
        details: `Status changed from ${previousStatus} to ${ticket.status}`,
      });

      if (ticket.status === "resolved") {
        ticketEvents.emit("ticketResolved", {
          ticket: ticket._id,
          user: req.user._id,
          details: "Ticket was resolved",
        });
      }
    }

    res.json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete ticket
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const isOwner = ticket.createdBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    if (req.user.role !== "admin" && ticket.status !== "open") {
      return res.status(400).json({
        message: "Only open tickets can be deleted",
      });
    }

    await ticket.deleteOne();

    res.json({ message: "Ticket deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
};
