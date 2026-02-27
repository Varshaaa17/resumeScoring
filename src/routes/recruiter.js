import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { dbHelpers } from "../db/database.js";
import { extractTextFromPdf, normalizeExtractedText } from "../services/pdfTextExtractor.js";
import { analyzeResumeAndJob } from "../services/aiClient.js";
import { computeFinalScore } from "../services/scoring.js";

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join("uploads", "resumes");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ dest: uploadsDir });

function requireRecruiter(req, res, next) {
  if (!req.session.userId || req.session.role !== "recruiter") {
    return res.status(401).json({ error: "Recruiter access required" });
  }
  return next();
}

router.use(requireRecruiter);

// Create job
router.post("/jobs", async (req, res) => {
  try {
    const {
      title,
      descriptionText,
      requiredSkills = [],
      softSkills = [],
      minYears,
      educationMin
    } = req.body;
    if (!title || !descriptionText) {
      return res.status(400).json({ error: "Missing title or descriptionText" });
    }
    const job = dbHelpers.createJob({
      recruiterId: req.session.userId,
      title,
      descriptionText,
      requiredSkills,
      softSkills,
      minYears,
      educationMin
    });
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create job" });
  }
});

// List recruiter jobs
router.get("/jobs", async (req, res) => {
  try {
    const jobs = dbHelpers.findJobsByRecruiter(req.session.userId);
    return res.json(jobs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

// Get job detail
router.get("/jobs/:jobId", async (req, res) => {
  try {
    const job = dbHelpers.findJobById(req.params.jobId);
    if (!job || job.recruiterId !== req.session.userId) {
      return res.status(404).json({ error: "Job not found" });
    }
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch job" });
  }
});

// Get applications for a job
router.get("/jobs/:jobId/applications", async (req, res) => {
  try {
    const job = dbHelpers.findJobById(req.params.jobId);
    if (!job || job.recruiterId !== req.session.userId) {
      return res.status(404).json({ error: "Job not found" });
    }

    const apps = dbHelpers.findApplicationsByJob(job.id);
    return res.json(apps);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch applications" });
  }
});

// Update application status (accept / reject)
router.patch("/applications/:applicationId/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const app = dbHelpers.findApplicationById(req.params.applicationId);
    if (!app) {
      return res.status(404).json({ error: "Application not found" });
    }
    const job = dbHelpers.findJobById(app.jobId);
    if (!job || job.recruiterId !== req.session.userId) {
      return res.status(404).json({ error: "Application not found" });
    }
    const updated = dbHelpers.updateApplicationStatus(app.id, status);
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update application status" });
  }
});

// Batch upload resumes for a job
router.post(
  "/jobs/:jobId/batch-score",
  upload.array("resumes", 20),
  async (req, res) => {
    try {
      const job = dbHelpers.findJobById(req.params.jobId);
      if (!job || job.recruiterId !== req.session.userId) {
        return res.status(404).json({ error: "Job not found" });
      }

      const jdText = job.descriptionText;

      const results = [];

      // For batch uploads we do not create real student accounts; this is purely ranking.
      // Students applying via the portal will go through the student routes instead.

      // eslint-disable-next-line no-restricted-syntax
      for (const file of req.files) {
        // eslint-disable-next-line no-await-in-loop
        const rawText = await extractTextFromPdf(file.path);
        const resumeText = normalizeExtractedText(rawText);

        // eslint-disable-next-line no-await-in-loop
        const ai = await analyzeResumeAndJob(resumeText, jdText);

        const jdSkills = (job.requiredSkills || []).concat(job.softSkills || []);
        const resumeSkills = (ai.technicalSkills || []).concat(ai.softSkills || []);

        const scoring = computeFinalScore({
          jdSkills,
          resumeSkills,
          resumeYears: ai.totalYearsExperience,
          requiredYears: job.minYears,
          candidateEduLevel: ai.education?.highestLevel,
          requiredEduLevel: job.educationMin,
          resumeText,
          jdText
        });

        results.push({
          filename: file.originalname,
          scoreSnapshot: {
            ...scoring,
            skillsDetail: {
              ...scoring.skillsDetail,
              technicalScore: null,
              softScore: null
            },
            timeline: {
              entries: ai.timeline || [],
              gaps: [],
              overlaps: []
            },
            aiStatus: ai.aiStatus,
            explanation: ai.explanation
          }
        });
      }

      return res.json(results.sort((a, b) => b.scoreSnapshot.finalScore - a.scoreSnapshot.finalScore));
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Batch scoring failed" });
    }
  }
);

export default router;
