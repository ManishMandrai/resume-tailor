"use client";

import { ResumeData, TemplateId, ATSScore, CoverLetterData, InterviewQuestion } from "@/src/types/resume";

// ─── Helpers ────────────────────────────────────────────────────────────────

function getApiKey(): string {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
        throw new Error(
            "Gemini API key not configured. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file."
        );
    }
    return apiKey;
}

const ENDPOINT = (key: string) =>
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;

export async function callGemini(prompt: string): Promise<string> {
    const apiKey = getApiKey();
    const response = await fetch(ENDPOINT(apiKey), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.4,
                topK: 32,
                topP: 0.95,
                maxOutputTokens: 8192,
            },
        }),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const message = (err as { error?: { message?: string } }).error?.message || `HTTP ${response.status}`;
        throw new Error(`Gemini API error: ${message}`);
    }

    const data = await response.json();
    const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText) throw new Error("Gemini returned an empty response. Please try again.");
    return rawText;
}

function repairTruncatedJSON(str: string): string {
    // Close any open strings first
    let result = str;

    // Count open brackets/braces to figure out what needs closing
    let openBraces = 0;
    let openBrackets = 0;
    let inString = false;
    let escape = false;

    for (let i = 0; i < result.length; i++) {
        const ch = result[i];
        if (escape) { escape = false; continue; }
        if (ch === "\\" && inString) { escape = true; continue; }
        if (ch === '"') { inString = !inString; continue; }
        if (inString) continue;
        if (ch === "{") openBraces++;
        else if (ch === "}") openBraces--;
        else if (ch === "[") openBrackets++;
        else if (ch === "]") openBrackets--;
    }

    // If we're mid-string, close it
    if (inString) result += '"';

    // Remove trailing comma before we close (invalid JSON)
    result = result.replace(/,\s*$/, "");

    // Close open brackets then braces
    for (let i = 0; i < openBrackets; i++) result += "]";
    for (let i = 0; i < openBraces; i++) result += "}";

    return result;
}

function parseJSON<T>(raw: string): T {
    const cleaned = raw
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/gi, "")
        .trim();

    // 1. Try as-is
    try {
        return JSON.parse(cleaned);
    } catch {
        // 2. Try extracting the outermost object/array
        const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        if (match) {
            try {
                return JSON.parse(match[1]);
            } catch {
                // 3. Try repairing truncated JSON
                try {
                    return JSON.parse(repairTruncatedJSON(match[1]));
                } catch {
                    // fall through
                }
            }
        }
        // 4. Try repairing the whole cleaned string
        try {
            return JSON.parse(repairTruncatedJSON(cleaned));
        } catch {
            throw new Error("Could not parse Gemini response as JSON. Please try again.");
        }
    }
}

// ─── Existing: tailorResume ──────────────────────────────────────────────────

export async function tailorResume(
    resumeText: string,
    jobDescription: string
): Promise<ResumeData> {
    const prompt = `You are an expert resume writer and ATS optimization specialist.

Here is the candidate's current resume content:
---
${resumeText}
---

Here is the job description they are applying for:
---
${jobDescription}
---

Rewrite the resume content to be perfectly tailored for this job. Optimize keywords, rewrite the summary, highlight relevant experience, and match the language of the JD. Make the content ATS-friendly by naturally incorporating keywords from the job description.

Return ONLY a valid JSON object with NO markdown formatting, NO code blocks, and NO extra text. The JSON must have exactly these fields:
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "Phone number",
  "location": "City, State",
  "linkedin": "linkedin URL or empty string",
  "website": "website URL or empty string",
  "summary": "2-3 sentence professional summary tailored to the job",
  "experience": [
    {
      "company": "Company Name",
      "title": "Job Title",
      "startDate": "Month Year",
      "endDate": "Month Year or Present",
      "location": "City, State",
      "bullets": ["Achievement or responsibility 1", "Achievement or responsibility 2"]
    }
  ],
  "education": [
    {
      "institution": "University Name",
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "graduationDate": "Year",
      "gpa": "3.8 or empty string"
    }
  ],
  "skills": ["Skill 1", "Skill 2", "Skill 3"]
}

Important rules:
- Extract real information from the resume — do not invent contact details
- Keep all real experience entries but rewrite bullets to match JD language
- Add relevant keywords from the JD naturally into bullet points
- Skills array should have 8-16 items most relevant to the JD
- Return ONLY the JSON, nothing else`;

    const rawText = await callGemini(prompt);
    const parsed = parseJSON<ResumeData>(rawText);

    if (!parsed.name || !parsed.experience || !parsed.skills) {
        throw new Error("Gemini response is missing required fields. Please try again.");
    }

    const normalized: ResumeData = {
        name: parsed.name || "",
        email: parsed.email || "",
        phone: parsed.phone || "",
        location: parsed.location || "",
        linkedin: parsed.linkedin || "",
        website: parsed.website || "",
        summary: parsed.summary || "",
        experience: Array.isArray(parsed.experience)
            ? parsed.experience.map((exp) => ({
                company: exp?.company || "",
                title: exp?.title || "",
                startDate: exp?.startDate || "",
                endDate: exp?.endDate || "",
                location: exp?.location || "",
                bullets: Array.isArray(exp?.bullets) ? exp.bullets.filter(Boolean) : [],
            }))
            : [],
        education: Array.isArray(parsed.education)
            ? parsed.education.map((edu) => ({
                institution: edu?.institution || "",
                degree: edu?.degree || "",
                field: edu?.field || "",
                graduationDate: edu?.graduationDate || "",
                gpa: edu?.gpa || "",
            }))
            : [],
        skills: Array.isArray(parsed.skills) ? parsed.skills.filter(Boolean) : [],
    };

    return normalized;
}

// ─── Existing: suggestTemplate ───────────────────────────────────────────────

export function suggestTemplate(resumeText: string): TemplateId {
    const lower = resumeText.toLowerCase();
    const marketingKeywords = ["marketing", "brand", "campaign", "social media", "creative", "advertising", "content", "sales"];
    const techKeywords = ["software", "engineer", "developer", "programming", "code", "api", "database", "cloud", "devops"];
    const financeKeywords = ["finance", "accounting", "audit", "investment", "banking", "cfo", "analyst", "compliance", "portfolio"];

    const techScore = techKeywords.filter((k) => lower.includes(k)).length;
    const marketingScore = marketingKeywords.filter((k) => lower.includes(k)).length;
    const financeScore = financeKeywords.filter((k) => lower.includes(k)).length;

    if (techScore >= marketingScore && techScore >= financeScore) return "minimal";
    if (marketingScore >= techScore && marketingScore >= financeScore) return "bold";
    if (financeScore >= techScore && financeScore >= marketingScore) return "corporate";
    return "modern";
}

// ─── NEW: calculateATSScore ──────────────────────────────────────────────────
// Both before AND after are scored using reconstructed plain text — same format,
// same signals, apples-to-apples comparison guaranteed.

function resumeToText(data: ResumeData): string {
    return [
        data.name,
        data.email,
        data.phone,
        data.location,
        data.linkedin,
        data.summary,
        ...data.experience.flatMap((e) => [
            e.title,
            e.company,
            e.startDate,
            e.endDate,
            ...e.bullets,
        ]),
        ...data.education.flatMap((e) => [
            e.institution,
            e.degree,
            e.field || "",
        ]),
        ...data.skills,
    ].filter(Boolean).join("\n");
}

export function calculateATSScore(
    resumeText: string,
    jobDescription: string,
    structured?: ResumeData
): ATSScore {
    // Always score plain text — structured gets converted to same format as raw
    const textToScore = structured ? resumeToText(structured) : resumeText;
    const scoreLower = textToScore.toLowerCase();
    const jdLower = jobDescription.toLowerCase();

    // 1. Keyword match — JD words (4+ chars) found in resume text
    const jdWords = [...new Set(
        jdLower
            .replace(/[^a-z0-9\s]/g, " ")
            .split(/\s+/)
            .filter((w) => w.length >= 4)
    )];
    const matchedKeywords = jdWords.filter((w) => scoreLower.includes(w));
    const keywordMatch = jdWords.length > 0
        ? Math.min(100, Math.round((matchedKeywords.length / jdWords.length) * 130))
        : 50;

    // 2. Formatting — exact same 6 regex signals on both raw and reconstructed text
    const formattingSignals = [
        /@[\w.]+\.\w+/.test(textToScore),                              // email
        /\+?\d[\d\s\-().]{6,}/.test(textToScore),                     // phone
        /\b(experience|developer|engineer|manager|analyst)\b/i.test(textToScore), // job title
        /\b(education|university|college|degree|bachelor|master)\b/i.test(textToScore), // education
        /\b(javascript|python|react|node|sql|java|typescript|css|html|aws|git)\b/i.test(textToScore), // tech skills
        textToScore.length > 300,                                        // enough content
    ];
    const formatting = Math.round(
        (formattingSignals.filter(Boolean).length / formattingSignals.length) * 100
    );

    // 3. Action verbs
    const actionVerbs = [
        "led", "built", "created", "developed", "managed", "improved", "increased",
        "reduced", "delivered", "launched", "designed", "implemented", "optimized",
        "collaborated", "architected", "spearheaded", "drove", "achieved", "generated",
        "streamlined", "automated", "migrated", "deployed", "mentored", "coordinated",
    ];
    const foundVerbs = actionVerbs.filter((v) => scoreLower.includes(v));
    const actionVerbScore = Math.min(100, Math.round((foundVerbs.length / 8) * 100));

    // 4. Quantification — for structured, take max of reconstructed vs original
    //    so the after score never drops just because text is shorter
    const structuredNumbers = textToScore.match(/\b\d+[\d%xX+kKmM]*\b/g)?.length ?? 0;
    const originalNumbers = structured
        ? (resumeText.match(/\b\d+[\d%xX+kKmM]*\b/g)?.length ?? 0)
        : structuredNumbers;
    const numberCount = structured
        ? Math.max(structuredNumbers, originalNumbers)
        : structuredNumbers;
    const quantification = Math.min(100, Math.round((numberCount / 6) * 100));

    // 5. Weighted overall
    const overall = Math.round(
        keywordMatch * 0.40 +
        formatting * 0.25 +
        actionVerbScore * 0.20 +
        quantification * 0.15
    );

    return {
        overall: Math.min(100, Math.max(0, overall)),
        keywordMatch: Math.min(100, Math.max(0, keywordMatch)),
        formatting: Math.min(100, Math.max(0, formatting)),
        actionVerbs: Math.min(100, Math.max(0, actionVerbScore)),
        quantification: Math.min(100, Math.max(0, quantification)),
    };
}
// ─── NEW: generateCoverLetter ────────────────────────────────────────────────

export async function generateCoverLetter(
    tailoredData: ResumeData,
    jobDescription: string
): Promise<CoverLetterData> {
    const prompt = `You are an expert cover letter writer. Write a compelling, concise cover letter.

Candidate resume data:
Name: ${tailoredData.name}
Summary: ${tailoredData.summary}
Most recent role: ${tailoredData.experience[0]?.title} at ${tailoredData.experience[0]?.company}
Key skills: ${tailoredData.skills.slice(0, 8).join(", ")}
Top achievements:
${tailoredData.experience
            .slice(0, 2)
            .flatMap((e) => e.bullets.slice(0, 2))
            .map((b) => `- ${b}`)
            .join("\n")}

Job description:
${jobDescription.slice(0, 1500)}

Write a 3-paragraph cover letter that:
1. Opens with a strong hook referencing the specific role/company from the JD
2. Middle paragraph: 2-3 specific achievements from their resume that directly match the JD requirements
3. Closes with clear call to action and enthusiasm

Rules:
- DO NOT use placeholder text like [Company Name] — extract the company name from the JD if present, or write generically
- Keep it under 280 words
- Professional but human tone, not robotic
- No "I am writing to apply for..." openers — be direct and confident

Return ONLY a JSON object:
{
  "content": "Full cover letter text here with paragraph breaks using \\n\\n",
  "wordCount": 245
}`;

    const rawText = await callGemini(prompt);
    const parsed = parseJSON<CoverLetterData>(rawText);

    if (!parsed.content) {
        throw new Error("Failed to generate cover letter. Please try again.");
    }

    return {
        content: parsed.content,
        wordCount: parsed.wordCount || parsed.content.split(/\s+/).length,
    };
}

// ─── NEW: generateInterviewQuestions ────────────────────────────────────────

export async function generateInterviewQuestions(
    tailoredData: ResumeData,
    jobDescription: string
): Promise<InterviewQuestion[]> {
    // Flatten all bullets for the prompt
    const allBullets = tailoredData.experience
        .flatMap((e) => e.bullets.map((b) => `[${e.title} at ${e.company}] ${b}`))
        .slice(0, 12);

    const prompt = `You are an expert interview coach. Generate 8 targeted interview questions for this candidate applying for this specific role.

Candidate profile:
Name: ${tailoredData.name}
Target role summary: ${tailoredData.summary}
Skills: ${tailoredData.skills.join(", ")}
Resume bullets:
${allBullets.map((b, i) => `${i + 1}. ${b}`).join("\n")}

Job description:
${jobDescription.slice(0, 1200)}

Generate exactly 8 questions — mix of:
- 2 behavioral (STAR-format, from their actual experience)
- 2 technical (based on their skills + JD requirements)
- 2 situational (hypothetical scenarios from the JD)
- 2 role-specific (about the specific position/company from JD)

For each question, pick the MOST RELEVANT bullet from their resume as the answer hook.

Return ONLY a JSON array (no wrapper object):
[
  {
    "question": "Tell me about a time you...",
    "category": "behavioral",
    "resumeBullet": "The exact or paraphrased bullet from their resume they should reference",
    "tip": "One sentence on how to frame their answer"
  }
]

Rules:
- Questions must be specific to THIS candidate's experience and THIS job — not generic
- resumeBullet must come from the actual bullets listed above
- tip should be tactical and concrete, not vague
- Return ONLY the JSON array, nothing else`;

    const rawText = await callGemini(prompt);

    // parseJSON handles both {} and [] top-level
    let parsed: InterviewQuestion[];
    const cleaned = rawText
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/gi, "")
        .trim();

    try {
        parsed = JSON.parse(cleaned);
    } catch {
        const match = cleaned.match(/\[[\s\S]*\]/);
        if (match) {
            parsed = JSON.parse(match[0]);
        } else {
            throw new Error("Could not parse interview questions. Please try again.");
        }
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error("Failed to generate interview questions. Please try again.");
    }

    // Normalize
    return parsed.map((q) => ({
        question: q.question || "",
        category: (["behavioral", "technical", "situational", "role-specific"].includes(q.category)
            ? q.category
            : "behavioral") as InterviewQuestion["category"],
        resumeBullet: q.resumeBullet || "",
        tip: q.tip || "",
    }));
}