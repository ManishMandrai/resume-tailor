
import { NextResponse } from "next/server";

const MAX_BODY_SIZE = 64 * 1024;
const MAX_PROMPT_LENGTH = 20_000;
const RATE_LIMIT = 10;
const RATE_WINDOW = 60_000;

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GROQ_MODEL = "openai/gpt-oss-20b";

const requestCounts = new Map<
  string,
  { count: number; resetAt: number }
>();

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now >= record.resetAt) {
    requestCounts.set(ip, {
      count: 1,
      resetAt: now + RATE_WINDOW,
    });
    return true;
  }

  if (record.count >= RATE_LIMIT) return false;

  record.count++;
  return true;
}

function getClientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) throw new Error("GEMINI_KEY_MISSING");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      }),
      signal: AbortSignal.timeout(30_000),
    }
  );

  if (!response.ok) {
    const error = new Error(`Gemini HTTP ${response.status}`);
    Object.assign(error, { status: response.status });
    throw error;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || "")
    .join("") || "";

  if (!text.trim()) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

async function callGroq(prompt: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) throw new Error("GROQ_KEY_MISSING");

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.4,
        max_completion_tokens: 8192,
      }),
      signal: AbortSignal.timeout(30_000),
    }
  );

  if (!response.ok) {
    const error = new Error(`Groq HTTP ${response.status}`);
    Object.assign(error, { status: response.status });
    throw error;
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content || "";

  if (!text.trim()) {
    throw new Error("Groq returned an empty response");
  }

  return text;
}

function isTemporaryFailure(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const status = (error as Error & { status?: number }).status;

  if (status === 429 || (status !== undefined && status >= 500)) {
    return true;
  }

  return (
    status === undefined &&
    (error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      error.message.includes("fetch failed") ||
      error.message.includes("empty response"))
  );
}

export async function POST(req: Request) {
  try {
    // Origin validation
    const origin = req.headers.get("origin");
    const requestOrigin = new URL(req.url).origin;

    if (!origin || origin !== requestOrigin) {
      return jsonError("Forbidden: Invalid request origin.", 403);
    }

    // Content type
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return jsonError("Content-Type must be application/json.", 415);
    }

    // Request size
    const contentLength = Number(
      req.headers.get("content-length") || 0
    );

    if (contentLength > MAX_BODY_SIZE) {
      return jsonError("Request body too large.", 413);
    }

    const bodyText = await req.text();

    if (new TextEncoder().encode(bodyText).byteLength > MAX_BODY_SIZE) {
      return jsonError("Request body too large.", 413);
    }

    // Input validation
    let body: { prompt?: unknown };

    try {
      body = JSON.parse(bodyText);
    } catch {
      return jsonError("Invalid JSON body.", 400);
    }

    const prompt = body?.prompt;

    if (typeof prompt !== "string" || !prompt.trim()) {
      return jsonError("A valid prompt is required.", 400);
    }

    if (prompt.length > MAX_PROMPT_LENGTH) {
      return jsonError("Prompt exceeds 20,000 characters.", 413);
    }

    // Rate limiting
    if (!checkRateLimit(getClientIp(req))) {
      return jsonError("Too many requests. Try again in a minute.", 429);
    }

    // Primary: Gemini
    try {
      const text = await callGemini(prompt);

      console.info("AI provider: Gemini");

      return NextResponse.json({
        text,
        provider: "gemini",
      });
    } catch (geminiError) {
      if (!isTemporaryFailure(geminiError)) {
        if (
          geminiError instanceof Error &&
          geminiError.message === "GEMINI_KEY_MISSING"
        ) {
          return jsonError("Gemini API key is not configured.", 500);
        }

        console.error("Gemini non-retryable error:", geminiError);
        return jsonError("Gemini API configuration error.", 502);
      }

      console.warn("Gemini temporarily unavailable. Switching to Groq.");
    }

    // Fallback: Groq
    try {
      const text = await callGroq(prompt);

      console.info("AI provider: Groq fallback");

      return NextResponse.json({
        text,
        provider: "groq",
      });
    } catch (groqError) {
      console.error("Both AI providers failed:", groqError);

      return jsonError(
        "AI services are temporarily unavailable. Please try again later.",
        503
      );
    }
  } catch (error) {
    console.error("POST /api/gemini error:", error);

    if (error instanceof Error && error.name === "TimeoutError") {
      return jsonError("AI request timed out.", 504);
    }

    return jsonError("Internal server error.", 500);
  }
}
