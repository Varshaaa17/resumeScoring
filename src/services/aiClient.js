import OpenAI from "openai";
import { config } from "../config.js";

let client = null;
if (config.openAiApiKey) {
  client = new OpenAI({ apiKey: config.openAiApiKey });
}

export async function analyzeResumeAndJob(resumeText, jdText) {
  if (!client) {
    return {
      aiStatus: "fallback-no-api-key",
      technicalSkills: [],
      softSkills: [],
      matchedSkills: [],
      missingSkills: [],
      bonusSkills: [],
      totalYearsExperience: null,
      timeline: [],
      education: null,
      reverseRecommendations: [],
      explanation:
        "AI analysis unavailable (no API key configured); using deterministic scoring only."
    };
  }

  const systemPrompt =
    "You are an ATS-style resume and job description analyzer. " +
    "You MUST return strict JSON only, no markdown or comments.";

  const userPrompt = `
Analyze the following resume and job description for matching.

Return a JSON object with EXACTLY these fields:
- technicalSkills: string[]  // normalized technical skill names from both resume and JD
- softSkills: string[]       // normalized soft skill names from both resume and JD
- matchedSkills: string[]    // skills clearly present in resume AND required/mentioned in JD
- missingSkills: string[]    // skills clearly required in JD but NOT in resume
- bonusSkills: string[]      // skills clearly in resume but not required in JD
- totalYearsExperience: number | null  // integer years
- timeline: { role: string, company: string, startDate: string, endDate: string }[]
- education: {
    highestLevel: string | null,   // e.g. "Bachelor's", "B.Tech", "BS", "Master's"
    field: string | null,
    institution: string | null
  } | null
- reverseRecommendations: { title: string, reason: string }[]
- explanation: string  // 2-4 sentence summary in plain English

Normalize education synonyms (e.g., B.Tech, BTech, BS all map to a Bachelor's-level degree).
Support abbreviations and related terms (e.g., JS ≈ JavaScript, ML ≈ Machine Learning).

RESUME:
${resumeText}

JOB_DESCRIPTION:
${jdText}
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 900,
    temperature: 0.1,
    response_format: { type: "json_object" }
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  return {
    aiStatus: "ok",
    ...parsed
  };
}

