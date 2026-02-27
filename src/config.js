import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  port: process.env.PORT || 4000,
  dbPath: process.env.DB_PATH || path.join(__dirname, "..", "data", "resume-matching.db"),
  sessionSecret: process.env.SESSION_SECRET || "change-me-in-prod",
  openAiApiKey: process.env.OPENAI_API_KEY || ""
};

if (!config.openAiApiKey) {
  // Non-fatal warning; app can still run with fallback scoring
  console.warn("[config] OPENAI_API_KEY not set; AI-based scoring will use fallback heuristics.");
}
