// Hybrid ATS scoring engine
// final = 100 * (0.40 * skills + 0.25 * experience + 0.20 * education + 0.15 * semantic)

function clamp01(v) {
  if (Number.isNaN(v) || v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

export function computeSkillsScore({ jdSkills = [], resumeSkills = [] }) {
  const jdSet = new Set(jdSkills.map((s) => s.toLowerCase()));
  const resumeSet = new Set(resumeSkills.map((s) => s.toLowerCase()));

  const matched = [];
  const missing = [];
  const bonus = [];

  jdSet.forEach((skill) => {
    if (resumeSet.has(skill)) matched.push(skill);
    else missing.push(skill);
  });

  resumeSet.forEach((skill) => {
    if (!jdSet.has(skill)) bonus.push(skill);
  });

  const skillsScore =
    jdSet.size === 0 ? 1 : clamp01(matched.length / Math.max(jdSet.size, 1));

  return {
    skillsScore,
    matched,
    missing,
    bonus
  };
}

export function computeExperienceScore({
  resumeYears,
  requiredYears
}) {
  if (!requiredYears || requiredYears <= 0) return 1;
  if (!resumeYears || resumeYears <= 0) return 0;
  return clamp01(resumeYears / requiredYears);
}

const EDUCATION_LEVELS = {
  none: 0,
  highschool: 1,
  diploma: 2,
  bachelor: 3,
  "bachelor's": 3,
  "b.tech": 3,
  btech: 3,
  bs: 3,
  be: 3,
  master: 4,
  "master's": 4,
  ms: 4,
  mba: 4,
  phd: 5,
  doctorate: 5
};

function canonicalEduLevel(input) {
  if (!input) return "none";
  const key = String(input).trim().toLowerCase();
  const entries = Object.keys(EDUCATION_LEVELS);
  for (const k of entries) {
    if (key.includes(k)) return k;
  }
  return "none";
}

export function computeEducationScore({
  candidateLevel,
  requiredLevel
}) {
  const candKey = canonicalEduLevel(candidateLevel);
  const reqKey = canonicalEduLevel(requiredLevel);
  const candNum = EDUCATION_LEVELS[candKey] ?? 0;
  const reqNum = EDUCATION_LEVELS[reqKey] ?? 0;

  if (!reqNum) return 1;
  if (!candNum) return 0;
  if (candNum >= reqNum) return 1;
  return clamp01(candNum / reqNum);
}

// Simple cosine similarity between two bag-of-words vectors
export function computeSemanticSimilarity(resumeText, jdText) {
  if (!resumeText || !jdText) return 0;
  const tokenize = (t) =>
    String(t)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

  const rTokens = tokenize(resumeText);
  const jTokens = tokenize(jdText);

  const rFreq = new Map();
  const jFreq = new Map();

  rTokens.forEach((w) => rFreq.set(w, (rFreq.get(w) || 0) + 1));
  jTokens.forEach((w) => jFreq.set(w, (jFreq.get(w) || 0) + 1));

  const allWords = new Set([...rFreq.keys(), ...jFreq.keys()]);
  let dot = 0;
  let rNormSq = 0;
  let jNormSq = 0;

  allWords.forEach((w) => {
    const rv = rFreq.get(w) || 0;
    const jv = jFreq.get(w) || 0;
    dot += rv * jv;
    rNormSq += rv * rv;
    jNormSq += jv * jv;
  });

  if (!rNormSq || !jNormSq) return 0;
  return clamp01(dot / (Math.sqrt(rNormSq) * Math.sqrt(jNormSq)));
}

export function computeFinalScore({
  jdSkills,
  resumeSkills,
  resumeYears,
  requiredYears,
  candidateEduLevel,
  requiredEduLevel,
  resumeText,
  jdText
}) {
  const skills = computeSkillsScore({ jdSkills, resumeSkills });
  const experience = computeExperienceScore({ resumeYears, requiredYears });
  const education = computeEducationScore({
    candidateLevel: candidateEduLevel,
    requiredLevel: requiredEduLevel
  });
  const semantic = computeSemanticSimilarity(resumeText, jdText);

  const final =
    100 *
    (0.4 * skills.skillsScore +
      0.25 * experience +
      0.2 * education +
      0.15 * semantic);

  return {
    finalScore: Math.round(final),
    components: {
      skills: skills.skillsScore,
      experience,
      education,
      semantic
    },
    skillsDetail: {
      matched: skills.matched,
      missing: skills.missing,
      bonus: skills.bonus
    }
  };
}

