# PRD — Interpretable Resume–Job Matching & Hiring Analytics Web App

### Product summary
Build a fully functional web application that helps **Recruiters** and **Students/Candidates** make **data-driven** hiring and application decisions through **interpretable analytics**. Recruiters post jobs and evaluate multiple applicants with ranked lists and explainable match insights. Students can browse jobs, apply, and independently assess ATS-style match scores by uploading a resume and job description.

### Goals
- **Increase recruiter decision quality & speed** by ranking candidates, showing match evidence, and summarizing gaps.
- **Increase candidate application effectiveness** via score breakdown, skill-gap analysis, and role recommendations.
- **Make scoring interpretable** (0–100) with a modular, explainable hybrid ATS formula plus structured AI extraction.

### Non-goals (initial release)
- End-to-end interview scheduling, video interviews, offer management.
- Automated background checks or identity verification.
- Training custom ML models (we use zero-shot LLM + deterministic scoring).

---

### Actors & permissions
#### Recruiter
- Create account, login
- Create and manage job posts (title, description text, required skills, optional skills, experience range, education)
- View applications per job
- Upload/process multiple resumes for a job (batch)
- View ranked candidates + per-candidate explainability
- Accept / reject candidate applications

#### Student (Candidate)
- Create account, login
- Browse/search posted jobs + view job details
- Apply to jobs by uploading resume (PDF/TXT)
- Run “ATS checker” by uploading resume + pasting job description text (even without applying)
- View breakdown bars (technical, soft skills, experience, education), skill gap analysis, timeline visualization, and reverse job recommendations

---

### Key user journeys (MVP)
#### Home → role selection
- Home page presents “Recruiter” and “Student” entry points.

#### Recruiter: post job → evaluate applicants
1. Recruiter logs in.
2. Creates a job post with description text.
3. Candidate applies (resume upload).
4. Recruiter opens job dashboard:
   - Sees applicant list with final scores.
   - Clicks a candidate to see match percentages, matched/missing skills, and suitability narrative.
5. Recruiter accepts/rejects application.

#### Recruiter: batch processing resumes for a job
1. Recruiter selects a job.
2. Uploads multiple resumes (PDF/TXT).
3. System extracts text, runs scoring, and shows a ranked list with explanations.

#### Student: browse → apply → interpret match
1. Student logs in.
2. Browses jobs and opens a job description.
3. Applies by uploading a resume.
4. Receives match result:
   - Horizontal bar fills for: technical skills, soft skills, experience, education.
   - Skill gap analysis (matched, missing, bonus).
   - Timeline visualization highlighting gaps/overlaps/inconsistencies.

#### Student: ATS checker (resume + JD text)
1. Student uploads resume and pastes job description text.
2. Receives score + breakdown + recommendations without applying.

---

### Functional requirements
#### Authentication & roles
- Two distinct login pages: Recruiter Login, Student Login.
- Role-based access control:
  - Recruiters can manage jobs and view applicants only for their jobs.
  - Students can apply to jobs and view their own application results.

#### Job posting (Recruiter)
- Create/edit/archive job posts.
- Store job description text in MongoDB.
- Optional structured fields (recommended for better scoring):
  - Required technical skills
  - Required soft skills
  - Min years experience (or range)
  - Education requirement (e.g., “Bachelor’s”, “B.Tech”, “BS”)

#### Resume upload + extraction
- Accept PDF/TXT uploads for resumes.
- Use **PDF.js** to extract text from PDFs.
- Normalize extracted text:
  - remove excess whitespace
  - normalize casing
  - basic punctuation cleanup
  - keep section cues (Experience, Education, Skills) when possible

#### Application workflow
- Students can apply to a job by uploading a resume.
- System stores application with:
  - resume file reference (or stored text)
  - extracted resume text
  - job reference
  - scoring results snapshot
  - status: submitted / accepted / rejected
- Recruiter can accept/reject applications; student can view status.

#### Scoring & analytics (core)
**Outputs must be explainable and structured**, including:
- Final score: **0–100**
- Breakdown scores: skills, experience, education, semantic similarity
- Skill gap analysis:
  - matched skills (resume ∩ JD)
  - missing skills (JD − resume)
  - additional/bonus skills (resume − JD)
- Suitability insight: short, recruiter-friendly summary (what matched, what’s missing, risk flags)
- Timeline analysis:
  - detect likely employment gaps
  - overlapping dates across roles (possible inconsistencies)
  - highlight missing months/years and provide a simple visualization dataset for the UI

#### Student-focused insights
- Horizontal bar visualization values for:
  - technical skills
  - soft skills
  - experience
  - education
- Reverse job recommendations:
  - based on resume-derived skills + experience domain
  - suggest top roles/job families with a short rationale

---

### Hybrid ATS scoring specification (MVP)
Implement a deterministic formula that is **modular, explainable, and backward-compatible** with keyword matching.

#### Score components & weights
- **Skills match (40%)**
- **Experience match via normalized years ratio (25%)**
- **Education level match (20%)**
- **Semantic similarity (15%)** using TF‑IDF or sentence embeddings + cosine similarity

#### Component definitions (interpretable)
- **Skills match (0–1)**:
  - Extract skill lists from both Resume and JD.
  - Support abbreviations and related terms via LLM normalization (e.g., “Bachelor’s” ≈ “B.Tech” ≈ “BTech”).
  - Compute overlap on normalized canonical skill names.
  - Optional: separate tech vs soft skill sub-scores.
- **Experience match (0–1)**:
  - Parse total relevant years from resume (LLM-assisted extraction).
  - Parse required years from JD (LLM-assisted extraction or recruiter field).
  - Normalize: `min(resume_years / required_years, 1.0)`; if no requirement, default to 1.0 with note.
- **Education match (0–1)**:
  - Map education levels to ordinal values (e.g., HighSchool=1, Diploma=2, Bachelor=3, Master=4, PhD=5).
  - Extract candidate highest education and JD minimum.
  - Score 1.0 if candidate ≥ required, else proportional (e.g., candidate/required capped at 1).
- **Semantic similarity (0–1)**:
  - TF‑IDF cosine similarity between normalized resume text and JD text (baseline).
  - Optionally upgrade to sentence embeddings cosine similarity when available.

#### Final score
\[
\text{final} = 100 \times (0.40 S + 0.25 E + 0.20 Edu + 0.15 Sem)
\]

#### Backward compatibility
- Keep existing keyword-based match as a sub-signal inside **Skills match** (or as a fallback when LLM fails).
- Persist both:
  - `skills.keywordMatch`
  - `skills.llmNormalizedMatch`
  - and store how the final `skillsScore` was computed.

---

### AI / NLP engine requirements
#### Model
- Use **GPT-4o** as the NLP engine (via API key in backend environment variables).

#### What GPT-4o must do (structured JSON)
From inputs {resume_text, job_description_text} return:
- Canonical skill extraction:
  - `technical_skills[]`, `soft_skills[]`
  - canonicalization + alias mapping (abbreviations, related terms)
- Experience extraction:
  - total years (and if possible, domain-relevant years)
  - timeline entries (company/role, start/end dates) + detected gaps/overlaps
- Education extraction:
  - highest level, degree names, major/field
  - normalize synonyms (Bachelor’s ↔ BTech/B.Tech/BS)
- Suggestions:
  - missing skills list (JD-centric)
  - bonus skills list (resume-centric)
  - reverse job recommendations (role titles + reasoning)
- A short explanation string for recruiter and student views.

#### Reliability & safety requirements
- Responses must be valid JSON (use strict prompting).
- If the model fails, fall back to:
  - regex/heuristic extraction + TF‑IDF similarity + keyword matching
  - and mark `aiStatus: "fallback"` in stored results.

---

### Data collection & preprocessing workflow
1. Candidate resumes uploaded in PDF/TXT formats.
2. PDF files processed using **PDF.js** to extract text automatically.
3. Job descriptions created by recruiters and stored in **MongoDB**.
4. Extracted resume text cleaned, normalized, and prepared for scoring.
5. Backend computes:
   - LLM structured extraction
   - deterministic hybrid score
   - visualization datasets (bars, timeline)
6. Recruiter dashboard fetches applications & AI insights.

---

### Storage (MongoDB) — proposed collections
#### `users`
- `_id`
- `role`: `"recruiter" | "student"`
- `name`, `email`, `passwordHash`
- timestamps

#### `jobs`
- `_id`, `recruiterId`
- `title`
- `descriptionText`
- `status`: `"open" | "closed" | "archived"`
- optional structured requirements: `requiredSkills[]`, `softSkills[]`, `minYears`, `educationMin`
- timestamps

#### `applications`
- `_id`, `jobId`, `studentId`
- `resumeFileMeta` (filename, mimetype, size, storage path) OR use GridFS
- `resumeText`
- `status`: `"submitted" | "accepted" | "rejected"`
- `scoreSnapshot` (store results at time of application)
- timestamps

#### `scoreSnapshots` (optional if not embedded)
- `applicationId` or `{jobId, studentId}`
- `finalScore`
- component scores + evidence + ai status
- timeline dataset
- skill-gap dataset

---

### API requirements (Express.js)
#### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

#### Recruiter
- `POST /api/recruiter/jobs`
- `GET /api/recruiter/jobs`
- `GET /api/recruiter/jobs/:jobId`
- `GET /api/recruiter/jobs/:jobId/applications`
- `POST /api/recruiter/jobs/:jobId/batch-score` (upload multiple resumes)
- `PATCH /api/recruiter/applications/:applicationId/status` (accept/reject)

#### Student
- `GET /api/jobs` (browse open jobs)
- `GET /api/jobs/:jobId`
- `POST /api/jobs/:jobId/apply` (resume upload)
- `POST /api/student/ats-check` (resume upload + JD text)
- `GET /api/student/applications`

#### Scoring service (internal)
- `POST /api/score` (resumeText + jdText → JSON results)

---

### UI/UX requirements (high level)
#### Public
- Home page: choose **Recruiter** or **Student**
- Two login pages, role-specific messaging and routing

#### Recruiter dashboard
- Jobs list + create job
- Job detail:
  - applicants table: name, final score, status, date applied
  - rank sorting + filters
- Candidate detail:
  - skill match % and breakdown
  - matched/missing/bonus skills
  - explanation + flags (gaps/overlaps)

#### Student dashboard
- Jobs board + job details
- Apply flow
- My applications: status + score
- ATS checker tool:
  - upload resume + paste JD text
  - results page:
    - horizontal bar fills: technical / soft / experience / education
    - skill gap analysis lists
    - timeline visualization (gap blocks, overlaps)
    - reverse recommendations

---

### Analytics & explainability requirements
For every score result, store and display:
- Component values and how they were computed
- Canonical skill mappings used (aliases → canonical)
- Evidence snippets (optional MVP+): 1–3 short resume excerpts supporting key matches

---

### Non-functional requirements
- **Performance**: typical scoring response < 10–20s (LLM-dependent); show progress states.
- **Security**:
  - store API keys in server env vars
  - hash passwords (bcrypt)
  - validate uploads (size/type)
- **Privacy**:
  - resumes contain PII; restrict access by role and ownership
  - provide a deletion capability (MVP+ if time-constrained)
- **Reliability**:
  - retries/backoff for LLM calls
  - fallbacks when LLM is unavailable

---

### MVP scope checklist
- Role selection home page
- Recruiter login + student login
- Recruiter: create job, view applications, accept/reject
- Student: browse jobs, apply
- PDF/TXT resume upload + PDF.js extraction
- GPT-4o structured extraction (skills/education/experience + gaps/overlaps)
- Hybrid ATS scoring (weighted, 0–100) + TF-IDF similarity baseline
- Student ATS checker (resume + JD text)
- Score breakdown bars + skill gap analysis + timeline dataset visualization

---

### Out of scope / future enhancements
- Better embeddings (vector DB) + advanced semantic search
- Skill ontology and industry-specific mappings
- Company-specific scoring templates / weight tuning
- Collaboration features (team recruiter accounts)
- Admin moderation and audit logs

---

### Risks & mitigations
- **LLM JSON formatting failures** → strict JSON prompting + schema validation + fallback scoring.
- **Resume parsing inaccuracies** → combine PDF.js with robust normalization; allow user edits for extracted text (MVP+).
- **Bias & fairness concerns** → focus on skills/experience evidence; avoid protected attributes; provide transparency in scoring.

