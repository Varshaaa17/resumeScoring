## Resume Matching & ATS Analytics Web App

This project implements the PRD for a **two-sided web app** where:

- **Recruiters** post jobs, upload/process resumes (batch or via applications), and see **ranked candidates** with an interpretable score breakdown.
- **Students/Candidates** browse jobs, apply, and run an **ATS checker** by uploading a resume + job description to see **technical/soft skills, experience, and education** match bars, skill-gap analysis, and narrative insights.

### Tech stack
- Backend: **Node.js + Express**
- Views: **EJS** server-rendered pages (home, login, dashboards, ATS checker)
- Database: **SQLite** (file-based, no installation needed!)
- File upload: `multer` to `uploads/resumes`
- PDF text extraction: **PDF.js** via `pdfjs-dist`
- AI engine: **GPT-4o** via `openai` SDK

### Key features implemented
- Home page with **Recruiter / Student** role selection.
- Separate login pages and **role-based dashboards**.
- Recruiter:
  - Create and list jobs.
  - View applications and scores for each job.
  - Batch upload resumes for scoring (no application accounts needed for batch).
- Student:
  - Browse open jobs and apply with a resume upload.
  - See application scores and components (skills, experience, education, semantic).
  - Use ATS Checker (resume + JD text) to see:
    - final score
    - horizontal bar fills for **technical skills, soft skills, experience, education**
    - matched / missing / bonus skills
    - reverse job recommendations and explanation.
- Hybrid scoring engine implementing:
  - Skills match (40%)
  - Experience (normalized years, 25%)
  - Education level match (20%)
  - Semantic similarity via cosine similarity (15%)

### Getting started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a `.env` file** in the project root (optional - defaults work fine):
   ```env
   SESSION_SECRET=some-long-secret-change-in-production
   OPENAI_API_KEY=sk-...  # Optional; if missing, heuristic fallback is used
   ```
   
   **Note:** The app uses **SQLite** (file-based database) - no MongoDB setup needed! The database file will be created automatically at `data/resume-matching.db`.

3. **Seed the database** with dummy data (optional but recommended for testing):
   ```bash
   npm run seed
   ```
   This creates 3 recruiters, 4 students, 6 jobs, and 6 sample applications.
   All users have password: `password123`

4. **Run the app:**
   ```bash
   npm run dev
   ```

5. **Open `http://localhost:4000`** and:
   - Login as a recruiter (e.g., `sarah@techrecruit.com` / `password123`) or student (e.g., `alex@student.edu` / `password123`)
   - Use Recruiter dashboard to create jobs and view applications.
   - Use Student dashboard to apply to jobs and run ATS checks.

