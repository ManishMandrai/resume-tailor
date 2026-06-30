// ─── NEW: generateClarifyingQuestions ────────────────────────────────────────
// Add this to the bottom of gemini.ts

import { callGemini } from "@/src/lib/gemini";


export interface ClarifyingQuestion {
  id: string;
  question: string;
  context: string; // why we're asking — shown as hint text
}

export async function generateClarifyingQuestions(
  resumeText: string,
  jobDescriptionOrRole: string,
  isRoleDescription: boolean
): Promise<ClarifyingQuestion[]> {
  const jdContext = isRoleDescription
    ? `The user is targeting this role: "${jobDescriptionOrRole}". Treat this as their target position.`
    : `Job description:\n${jobDescriptionOrRole.slice(0, 1500)}`;

  const prompt = `You are a smart resume coach. A candidate wants to tailor their resume.

${jdContext}

Candidate's current resume:
---
${resumeText.slice(0, 2000)}
---

Identify 2-3 specific gaps between the candidate's resume and the target role. For each gap, ask ONE short, targeted question to uncover hidden experience the candidate may have forgotten to include.

Rules:
- Ask about REAL gaps only — don't ask about things already on the resume
- Questions should be conversational, not robotic
- Focus on: missing skills, unlisted projects, unstated experience, soft skills gaps
- Keep each question under 20 words
- context should explain WHY you're asking in one short sentence

Return ONLY a JSON array:
[
  {
    "id": "q1",
    "question": "Have you worked with React, even in personal or college projects?",
    "context": "The role requires React but your resume only shows Vue."
  }
]

Return ONLY the JSON array, nothing else.`;

  const rawText = await callGemini(prompt);

  const cleaned = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/gi, "")
    .trim();

  let parsed: ClarifyingQuestion[];
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      // If parsing fails, return empty — don't block the user
      return [];
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.slice(0, 3).map((q, i) => ({
    id: q.id || `q${i + 1}`,
    question: q.question || "",
    context: q.context || "",
  }));
}