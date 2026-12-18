import { NextResponse } from "next/server";

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Gemini API key not configured. Please add GEMINI_API_KEY to your .env.local file (no NEXT_PUBLIC_ prefix)."
    );
  }
  return apiKey;
}

const ENDPOINT = (key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ message: "Missing prompt" }, { status: 400 });
    }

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
      const message =
        (err as { error?: { message?: string } }).error?.message ||
        `HTTP ${response.status}`;
      return NextResponse.json(
        { message: `Gemini API error: ${message}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      return NextResponse.json(
        { message: "Gemini returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ text: rawText }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("POST /api/gemini error:", err);
    return NextResponse.json({ message }, { status: 500 });
  }
}
