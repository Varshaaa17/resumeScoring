import express from "express";
import bcrypt from "bcryptjs";
import { dbHelpers } from "../db/database.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const existing = dbHelpers.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = dbHelpers.createUser({ name, email, passwordHash, role });
    req.session.userId = user.id;
    req.session.role = user.role;
    return res.json({ id: user.id, name: user.name, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = dbHelpers.findUserByEmail(email);
    if (!user || user.role !== role) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    req.session.userId = user.id;
    req.session.role = user.role;
    return res.json({ id: user.id, name: user.name, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.json({ ok: true });
  });
});

router.get("/me", async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ error: "Not logged in" });
    const user = dbHelpers.findUserById(req.session.userId);
    if (!user) return res.status(401).json({ error: "Not logged in" });
    return res.json({ id: user.id, name: user.name, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch current user" });
  }
});

export default router;
