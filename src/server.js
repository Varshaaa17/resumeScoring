import express from "express";
import session from "express-session";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";
import "./db/database.js"; // Initialize SQLite database
import authRoutes from "./routes/auth.js";
import recruiterRoutes from "./routes/recruiter.js";
import studentRoutes from "./routes/student.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// SQLite database is initialized in ./db/database.js
console.log("[server] SQLite database initialized");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    name: "sid",
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false
  })
);

// Static files
app.use("/static", express.static(path.join(__dirname, "..", "public")));

// View engine (basic pages)
app.set("views", path.join(__dirname, "..", "views"));
app.set("view engine", "ejs");

// Home + simple login pages
app.get("/", (req, res) => {
  res.render("home");
});

app.get("/login/recruiter", (req, res) => {
  res.render("login", { role: "recruiter" });
});

app.get("/login/student", (req, res) => {
  res.render("login", { role: "student" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/student", studentRoutes);

// Basic dashboards (placeholder; UI can call APIs)
app.get("/dashboard/recruiter", (req, res) => {
  if (!req.session.userId || req.session.role !== "recruiter") {
    return res.redirect("/login/recruiter");
  }
  return res.render("dashboard-recruiter");
});

app.get("/dashboard/student", (req, res) => {
  if (!req.session.userId || req.session.role !== "student") {
    return res.redirect("/login/student");
  }
  return res.render("dashboard-student");
});

app.get("/ats-checker", (req, res) => {
  if (!req.session.userId || req.session.role !== "student") {
    return res.redirect("/login/student");
  }
  return res.render("ats-checker");
});

// Healthcheck
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(config.port, () => {
  console.log(`[server] Listening on http://localhost:${config.port}`);
}).on("error", (err) => {
  console.error("[server] Failed to start:", err);
  process.exit(1);
});

// Handle uncaught errors
process.on("uncaughtException", (err) => {
  console.error("[server] Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("[server] Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

