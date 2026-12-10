require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const { protect, adminOnly } = require("./middleware/authMiddleware");
const ticketRoutes = require("./routes/ticketRoutes");
const commentRoutes = require("./routes/commentRoutes");
require("./utils/eventListeners");
const activityRoutes = require("./routes/activityRoutes");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "https://ticket-desk-eta.vercel.app"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activity", activityRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Support Ticket API is running" });
});

app.get("/api/auth/me", protect, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/admin/test", protect, adminOnly, (req, res) => {
  res.json({ message: "Admin access granted" });
});

app.use("/api/tickets", ticketRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
