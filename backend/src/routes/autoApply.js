import express from "express";
import { Profile, Application } from "../models/index.js";
import { checkLinkedInSession, loginLinkedIn, autoApplyJob, batchAutoApply } from "../services/playwrightService.js";

const router = express.Router();

// ── Check LinkedIn login status ───────────────────────────
router.get("/linkedin/status", async (req, res) => {
  try {
    const loggedIn = await checkLinkedInSession();
    res.json({ loggedIn });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Open browser for LinkedIn login ──────────────────────
router.post("/linkedin/login", async (req, res) => {
  try {
    const result = await loginLinkedIn();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Auto-apply to a single job ────────────────────────────
router.post("/auto-apply", async (req, res) => {
  try {
    const { job, coverLetter } = req.body;
    const profile = await Profile.findOne();
    if (!profile) return res.status(400).json({ error: "No profile found. Set up your profile first." });

    const result = await autoApplyJob(job, profile, coverLetter || "");

    // Save to applications tracker
    if (result.success) {
      await Application.findOneAndUpdate(
        { jobId: job.id },
        {
          jobId: job.id, jobTitle: job.title, company: job.company,
          location: job.location, applyUrl: job.applyUrl,
          easyApply: true, status: "applied",
          matchScore: job.match?.score || 0,
          matchVerdict: job.match?.verdict || "",
          coverLetter: coverLetter || "",
          appliedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Batch auto-apply ──────────────────────────────────────
router.post("/auto-apply/batch", async (req, res) => {
  try {
    const { jobs, coverLetters } = req.body;
    const profile = await Profile.findOne();
    if (!profile) return res.status(400).json({ error: "No profile found." });

    // Only easy apply jobs
    const easyJobs = jobs.filter(j => j.easyApply);
    if (easyJobs.length === 0) return res.status(400).json({ error: "No Easy Apply jobs selected." });

    const results = await batchAutoApply(easyJobs, profile, coverLetters || {});

    // Save all to tracker
    for (const r of results) {
      if (r.success) {
        const job = jobs.find(j => j.id === r.jobId);
        if (job) {
          await Application.findOneAndUpdate(
            { jobId: job.id },
            {
              jobId: job.id, jobTitle: job.title, company: job.company,
              location: job.location, applyUrl: job.applyUrl,
              easyApply: true, status: "applied", appliedAt: new Date(),
              matchScore: job.match?.score || 0,
              matchVerdict: job.match?.verdict || "",
            },
            { upsert: true, new: true }
          );
        }
      }
    }

    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
