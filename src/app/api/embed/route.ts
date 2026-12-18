import { NextResponse } from "next/server";

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY not configured.");
  }
  return apiKey;
}

const ENDPOINT = (key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${key}`;

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ message: "Missing text" }, { status: 400 });
    }

    const apiKey = getApiKey();

    const response = await fetch(ENDPOINT(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/text-embedding-004",
        content: { parts: [{ text }] },
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const message =
        (err as { error?: { message?: string } }).error?.message ||
        `HTTP ${response.status}`;
      return NextResponse.json(
        { message: `Embedding API error: ${message}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const embedding: number[] = data?.embedding?.values || [];

    if (!embedding.length) {
      return NextResponse.json(
        { message: "Embedding API returned no vector." },
        { status: 502 }
      );
    }

    return NextResponse.json({ embedding }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("POST /api/embed error:", err);
    return NextResponse.json({ message }, { status: 500 });
  }
}
