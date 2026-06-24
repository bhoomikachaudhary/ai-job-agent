import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    experience: String,
    education: String,
    preferredLocations: [String],
    jobPreferences: String,
    projects: [
      {
        name: String,
        description: String,
        techStack: [String],
        url: String,
      },
    ],
    resumeUrl: String,
  },
  { timestamps: true }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: String,
    jobTitle: String,
    company: String,
    location: String,
    applyUrl: String,
    easyApply: Boolean,
    status: {
      type: String,
      enum: ["pending", "applied", "reviewing", "interview", "rejected", "offer"],
      default: "pending",
    },
    matchScore: Number,
    matchVerdict: String,
    coverLetter: String,
    appliedAt: Date,
    notes: String,
  },
  { timestamps: true }
);

export const Profile = mongoose.model("Profile", profileSchema);
export const Application = mongoose.model("Application", applicationSchema);
