import express from "express";
import { Profile, Application } from "../models/index.js";
import { searchLinkedInJobs } from "../services/jobService.js";
import { batchScoreJobs, generateCoverLetter } from "../services/aiService.js";

const router = express.Router();

const noGroqKey = () => !process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === "your_groq_api_key_here";

// ── Profile ──────────────────────────────────────────────
router.get("/profile", async (req, res) => {
  try {
    const profile = await Profile.findOne();
    res.json(profile || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/profile", async (req, res) => {
  try {
    await Profile.deleteMany();
    const profile = new Profile(req.body);
    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error("Profile save error:", err.message);
    res.status(500).json({ error: "Failed to save profile: " + err.message });
  }
});

// ── Jobs ─────────────────────────────────────────────────
router.get("/jobs", async (req, res) => {
  try {
    const { keywords, location, jobType } = req.query;
    const jobs = await searchLinkedInJobs({ keywords, location, jobType });
    res.json({ jobs, source: process.env.USE_MOCK_DATA === "true" ? "mock" : "live" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/jobs/score", async (req, res) => {
  try {
    const { jobs } = req.body;
    const profile = await Profile.findOne();
    if (!profile) return res.status(400).json({ error: "No profile found. Set up your profile first." });

    if (noGroqKey()) {
      const mockScored = jobs.map((j, i) => ({
        ...j,
        match: {
          score: [92, 85, 78, 70, 65, 55, 48, 40][i % 8],
          verdict: ["Excellent Match", "Strong Match", "Good Match", "Weak Match"][Math.floor(i / 2) % 4],
          matchedSkills: j.skills.slice(0, 3),
          missingSkills: j.skills.slice(3),
          reason: "Mock scoring — add your Groq API key for real AI matching.",
        },
      }));
      return res.json(mockScored.sort((a, b) => b.match.score - a.match.score));
    }

    const scored = await batchScoreJobs(jobs, profile);
    res.json(scored);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Cover Letter ─────────────────────────────────────────
router.post("/cover-letter", async (req, res) => {
  try {
    const { job } = req.body;
    const profile = await Profile.findOne();
    if (!profile) return res.status(400).json({ error: "No profile found." });

    if (noGroqKey()) {
      return res.json({
        coverLetter: `Dear Hiring Manager,

I am writing to express my strong interest in the ${job.title} position at ${job.company}. As a 2026-batch Java and Python developer with hands-on experience in Spring Boot, REST APIs, Docker, and Azure, I believe I am a strong fit for this role.

During my academic and project journey, I built and deployed three full-stack applications: a Spring Boot e-commerce platform on Azure, an NLP-based language translator using Python, and a blockchain-based voting system. These projects gave me practical experience with the technologies your team works with daily.

I am excited about the opportunity to bring my skills to ${job.company} and grow as part of your engineering team. I would welcome the chance to discuss how my background aligns with your needs. Thank you for your consideration.

Sincerely,
${profile.name || "Bhoomika"}`,
      });
    }

    const coverLetter = await generateCoverLetter(job, profile);
    res.json({ coverLetter });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Applications ─────────────────────────────────────────
router.get("/applications", async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/applications", async (req, res) => {
  try {
    const app = new Application(req.body);
    await app.save();
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/applications/:id", async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/applications/:id", async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Stats ─────────────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const total = await Application.countDocuments();
    const byStatus = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    const avgScore = await Application.aggregate([{ $group: { _id: null, avg: { $avg: "$matchScore" } } }]);
    res.json({
      total,
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
      avgMatchScore: Math.round(avgScore[0]?.avg || 0),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
