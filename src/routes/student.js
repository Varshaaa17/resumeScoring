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

function requireStudent(req, res, next) {
  if (!req.session.userId || req.session.role !== "student") {
    return res.status(401).json({ error: "Student access required" });
  }
  return next();
}

// Public: list open jobs
router.get("/jobs", async (req, res) => {
  try {
    const jobs = dbHelpers.findOpenJobs();
    return res.json(jobs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

// Public: get job detail
router.get("/jobs/:jobId", async (req, res) => {
  try {
    const job = dbHelpers.findJobById(req.params.jobId);
    if (!job || job.status !== "open") {
      return res.status(404).json({ error: "Job not found" });
    }
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch job" });
  }
});

// Student-only from here
router.use(requireStudent);

// Apply to a job
router.post(
  "/jobs/:jobId/apply",
  upload.single("resume"),
  async (req, res) => {
    try {
      const job = dbHelpers.findJobById(req.params.jobId);
      if (!job || job.status !== "open") {
        return res.status(404).json({ error: "Job not found" });
      }
      if (!req.file) {
        return res.status(400).json({ error: "Resume file is required" });
      }

      const jdText = job.descriptionText;
      const rawText = await extractTextFromPdf(req.file.path);
      const resumeText = normalizeExtractedText(rawText);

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

      const application = dbHelpers.createApplication({
        jobId: job.id,
        studentId: req.session.userId,
        resumeFileMeta: {
          filename: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          path: req.file.path
        },
        resumeText,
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

      return res.json(application);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to apply to job" });
    }
  }
);

// ATS checker: resume + JD text, no application
router.post(
  "/ats-check",
  upload.single("resume"),
  async (req, res) => {
    try {
      const { jdText } = req.body;
      if (!jdText || !jdText.trim()) {
        return res.status(400).json({ error: "Job description text is required" });
      }
      if (!req.file) {
        return res.status(400).json({ error: "Resume file is required" });
      }

      console.log("[ATS Check] Processing resume:", req.file.originalname);
      console.log("[ATS Check] File path:", req.file.path);

      let rawText;
      try {
        rawText = await extractTextFromPdf(req.file.path);
        console.log("[ATS Check] Extracted text length:", rawText.length);
      } catch (pdfError) {
        console.error("[ATS Check] PDF extraction error:", pdfError);
        // Try to read as text file if PDF fails
        if (req.file.mimetype === "text/plain" || req.file.originalname.endsWith(".txt")) {
          rawText = fs.readFileSync(req.file.path, "utf-8");
        } else {
          return res.status(400).json({ 
            error: "Failed to extract text from PDF. Please ensure the file is a valid PDF or TXT file.",
            details: pdfError.message 
          });
        }
      }

      const resumeText = normalizeExtractedText(rawText);
      
      if (!resumeText || resumeText.trim().length < 10) {
        return res.status(400).json({ error: "Resume text is too short or empty. Please check your file." });
      }

      console.log("[ATS Check] Calling AI analysis...");
      const ai = await analyzeResumeAndJob(resumeText, jdText);
      console.log("[ATS Check] AI analysis complete");

      const jdSkills = (ai.missingSkills || []).concat(ai.matchedSkills || []);
      const resumeSkills = (ai.matchedSkills || []).concat(ai.bonusSkills || []);

      const scoring = computeFinalScore({
        jdSkills,
        resumeSkills,
        resumeYears: ai.totalYearsExperience,
        requiredYears: null,
        candidateEduLevel: ai.education?.highestLevel,
        requiredEduLevel: null,
        resumeText,
        jdText
      });

      const technicalBar = scoring.components.skills;
      const softBar = technicalBar; // placeholder: we could split by skill type in future
      const experienceBar = scoring.components.experience;
      const educationBar = scoring.components.education;

      // Clean up uploaded file
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.warn("[ATS Check] Failed to cleanup file:", cleanupError);
      }

      return res.json({
        finalScore: scoring.finalScore,
        bars: {
          technical: technicalBar,
          soft: softBar,
          experience: experienceBar,
          education: educationBar
        },
        skills: {
          matched: ai.matchedSkills || [],
          missing: ai.missingSkills || [],
          bonus: ai.bonusSkills || []
        },
        timeline: {
          entries: ai.timeline || [],
          gaps: [],
          overlaps: []
        },
        reverseRecommendations: ai.reverseRecommendations || [],
        aiStatus: ai.aiStatus,
        explanation: ai.explanation || "Score calculated based on resume and job description match."
      });
    } catch (err) {
      console.error("[ATS Check] Error:", err);
      // Clean up file on error
      if (req.file && req.file.path) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
          console.warn("[ATS Check] Failed to cleanup file on error:", cleanupError);
        }
      }
      return res.status(500).json({ 
        error: "ATS check failed", 
        details: err.message || "An unexpected error occurred. Please try again." 
      });
    }
  }
);

// Student applications list
router.get("/applications", async (req, res) => {
  try {
    const apps = dbHelpers.findApplicationsByStudent(req.session.userId);
    return res.json(apps);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch applications" });
  }
});

export default router;
