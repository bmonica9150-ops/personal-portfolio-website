const express = require("express");
const rateLimit = require("express-rate-limit");
const Message = require("../models/Message");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Stop spam: 5 messages per hour per IP
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: process.env.NODE_ENV === "test" ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function validate({ name, email, message }) {
  if (typeof name !== "string" || !name.trim()) return "Name is required";
  if (name.trim().length > 100) return "Name is too long (max 100 characters)";
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) return "Please enter a valid email";
  if (typeof message !== "string" || !message.trim()) return "Message is required";
  if (message.trim().length > 2000) return "Message is too long (max 2000 characters)";
  return null;
}

// POST /api/contact - public
router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const problem = validate(req.body || {});
    if (problem) return res.status(400).json({ error: problem });

    const { name, email, message } = req.body;
    const saved = await Message.create({ name, email, message });
    res.status(201).json({ message: "Thanks! Your message has been sent.", id: saved._id });
  } catch (err) {
    next(err);
  }
});

// GET /api/contact - admin only, newest first
router.get("/", protect, async (req, res, next) => {
  try {
    res.json(await Message.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/contact/:id - admin only
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const msg = await Message.findByIdAndDelete(req.params.id);
    if (!msg) return res.status(404).json({ error: "Message not found" });
    res.json({ message: "Message deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
