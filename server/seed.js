// Run once:  npm run seed
// Creates the admin account (from .env) and starter projects. EDIT the projects to match your real work.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Project = require("./models/Project");
const User = require("./models/User");

const projects = [
  {
    title: "CareerLens AI",
    description:
      "Matches a resume against a job description and highlights how well they align, so candidates know what to improve.",
    techStack: ["AI", "Data Science"],
    githubUrl: "",
    liveUrl: "",
    featured: true,
  },
  {
    title: "AI-Based Personalized Learning Assistant",
    description:
      "A learning assistant that adapts study content to the learner. Replace this text with what yours actually does.",
    techStack: ["AI", "Data Science"],
    githubUrl: "",
    liveUrl: "",
    featured: true,
  },
  {
    title: "Personal Portfolio Website",
    description:
      "This site: a full-stack MERN portfolio with JWT-protected admin dashboard, with projects and contact messages stored in MongoDB.",
    techStack: ["React", "Vite", "Node.js", "Express", "MongoDB", "JWT"],
    githubUrl: "",
    liveUrl: "",
    featured: false,
  },
];

(async () => {
  try {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first");
    }
    if (ADMIN_PASSWORD.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters");

    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/portfolio");

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.findOneAndUpdate(
      { email: ADMIN_EMAIL.toLowerCase() },
      { email: ADMIN_EMAIL.toLowerCase(), passwordHash },
      { upsert: true, setDefaultsOnInsert: true }
    );
    console.log(`Admin account ready: ${ADMIN_EMAIL}`);

    await Project.deleteMany({});
    await Project.insertMany(projects);
    console.log(`Seeded ${projects.length} projects`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
