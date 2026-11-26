
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { getTicketActivity } = require("../controllers/activityController");

router.use(protect);

router.get("/:ticketId", getTicketActivity);

module.exports = router;
