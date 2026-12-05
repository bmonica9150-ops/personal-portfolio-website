const express = require("express");
const Project = require("../models/Project");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Only allow known fields from the request body
const pick = (body) => {
  const { title, description, techStack, githubUrl, liveUrl, featured } = body || {};
  return { title, description, techStack, githubUrl, liveUrl, featured };
};

// GET /api/projects - public list (featured first, then newest)
router.get("/", async (req, res, next) => {
  try {
    res.json(await Project.find().sort({ featured: -1, createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id - public single project
router.get("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// POST /api/projects - admin only
router.post("/", protect, async (req, res, next) => {
  try {
    res.status(201).json(await Project.create(pick(req.body)));
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:id - admin only
router.put("/:id", protect, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id - admin only
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
