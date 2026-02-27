import Database from "better-sqlite3";
import { config } from "../config.js";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

// Ensure data directory exists
const dbDir = path.dirname(config.dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize database
const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL"); // Better concurrency

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('recruiter', 'student')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    recruiterId TEXT NOT NULL,
    title TEXT NOT NULL,
    descriptionText TEXT NOT NULL,
    requiredSkills TEXT, -- JSON array
    softSkills TEXT, -- JSON array
    minYears INTEGER,
    educationMin TEXT,
    status TEXT DEFAULT 'open' CHECK(status IN ('open', 'closed', 'archived')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiterId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    jobId TEXT NOT NULL,
    studentId TEXT NOT NULL,
    resumeFileMeta TEXT, -- JSON object
    resumeText TEXT,
    status TEXT DEFAULT 'submitted' CHECK(status IN ('submitted', 'accepted', 'rejected')),
    scoreSnapshot TEXT, -- JSON object
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (jobId) REFERENCES jobs(id),
    FOREIGN KEY (studentId) REFERENCES users(id)
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_jobs_recruiter ON jobs(recruiterId);
  CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(jobId);
  CREATE INDEX IF NOT EXISTS idx_applications_student ON applications(studentId);
`);

// Helper functions
export const dbHelpers = {
  // Users
  createUser: (user) => {
    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, passwordHash, role)
      VALUES (?, ?, ?, ?, ?)
    `);
    const id = user.id || randomUUID();
    stmt.run(id, user.name, user.email, user.passwordHash, user.role);
    const result = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    return result;
  },

  findUserByEmail: (email) => {
    const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
    return stmt.get(email);
  },

  findUserById: (id) => {
    const stmt = db.prepare("SELECT * FROM users WHERE id = ?");
    return stmt.get(id);
  },

  // Jobs
  createJob: (job) => {
    const stmt = db.prepare(`
      INSERT INTO jobs (id, recruiterId, title, descriptionText, requiredSkills, softSkills, minYears, educationMin, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const id = job.id || randomUUID();
    stmt.run(
      id,
      job.recruiterId,
      job.title,
      job.descriptionText,
      JSON.stringify(job.requiredSkills || []),
      JSON.stringify(job.softSkills || []),
      job.minYears || null,
      job.educationMin || null,
      job.status || "open"
    );
    const result = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
    result.requiredSkills = JSON.parse(result.requiredSkills || "[]");
    result.softSkills = JSON.parse(result.softSkills || "[]");
    return result;
  },

  findJobById: (id) => {
    const stmt = db.prepare("SELECT * FROM jobs WHERE id = ?");
    const job = stmt.get(id);
    if (job) {
      job.requiredSkills = JSON.parse(job.requiredSkills || "[]");
      job.softSkills = JSON.parse(job.softSkills || "[]");
    }
    return job;
  },

  findJobsByRecruiter: (recruiterId) => {
    const stmt = db.prepare("SELECT * FROM jobs WHERE recruiterId = ? ORDER BY createdAt DESC");
    const jobs = stmt.all(recruiterId);
    return jobs.map((job) => ({
      ...job,
      requiredSkills: JSON.parse(job.requiredSkills || "[]"),
      softSkills: JSON.parse(job.softSkills || "[]")
    }));
  },

  findOpenJobs: () => {
    const stmt = db.prepare("SELECT * FROM jobs WHERE status = 'open' ORDER BY createdAt DESC");
    const jobs = stmt.all();
    return jobs.map((job) => ({
      ...job,
      requiredSkills: JSON.parse(job.requiredSkills || "[]"),
      softSkills: JSON.parse(job.softSkills || "[]")
    }));
  },

  // Applications
  createApplication: (application) => {
    const stmt = db.prepare(`
      INSERT INTO applications (id, jobId, studentId, resumeFileMeta, resumeText, status, scoreSnapshot)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const id = application.id || randomUUID();
    stmt.run(
      id,
      application.jobId,
      application.studentId,
      JSON.stringify(application.resumeFileMeta || {}),
      application.resumeText || null,
      application.status || "submitted",
      JSON.stringify(application.scoreSnapshot || {})
    );
    const result = db.prepare("SELECT * FROM applications WHERE id = ?").get(id);
    result.resumeFileMeta = JSON.parse(result.resumeFileMeta || "{}");
    result.scoreSnapshot = JSON.parse(result.scoreSnapshot || "{}");
    return result;
  },

  findApplicationsByJob: (jobId) => {
    const stmt = db.prepare(`
      SELECT a.*, u.name as studentName, u.email as studentEmail
      FROM applications a
      JOIN users u ON a.studentId = u.id
      WHERE a.jobId = ?
      ORDER BY json_extract(a.scoreSnapshot, '$.finalScore') DESC
    `);
    const apps = stmt.all(jobId);
    return apps.map((app) => ({
      ...app,
      resumeFileMeta: JSON.parse(app.resumeFileMeta || "{}"),
      scoreSnapshot: JSON.parse(app.scoreSnapshot || "{}"),
      studentId: { id: app.studentId, _id: app.studentId, name: app.studentName, email: app.studentEmail }
    }));
  },

  findApplicationsByStudent: (studentId) => {
    const stmt = db.prepare(`
      SELECT a.*, j.title as jobTitle
      FROM applications a
      JOIN jobs j ON a.jobId = j.id
      WHERE a.studentId = ?
      ORDER BY a.createdAt DESC
    `);
    const apps = stmt.all(studentId);
    return apps.map((app) => ({
      ...app,
      resumeFileMeta: JSON.parse(app.resumeFileMeta || "{}"),
      scoreSnapshot: JSON.parse(app.scoreSnapshot || "{}"),
      jobId: { id: app.jobId, _id: app.jobId, title: app.jobTitle }
    }));
  },

  findApplicationById: (id) => {
    const stmt = db.prepare("SELECT * FROM applications WHERE id = ?");
    const app = stmt.get(id);
    if (app) {
      app.resumeFileMeta = JSON.parse(app.resumeFileMeta || "{}");
      app.scoreSnapshot = JSON.parse(app.scoreSnapshot || "{}");
    }
    return app;
  },

  updateApplicationStatus: (id, status) => {
    const stmt = db.prepare("UPDATE applications SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?");
    stmt.run(status, id);
    return dbHelpers.findApplicationById(id);
  },

  // Utility
  deleteAll: () => {
    db.exec("DELETE FROM applications; DELETE FROM jobs; DELETE FROM users;");
  }
};

export default db;
