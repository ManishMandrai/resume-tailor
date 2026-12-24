import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const limiter = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 m"), // 10 per minute per IP
  prefix: "embed",
});

const MAX_CHARS = 10_000;

const fail = (message: string, status: number) =>
  NextResponse.json({ message }, { status });

export async function POST(req: Request) {
  try {
    // only your own site (can be faked, so not enough alone)
    if (req.headers.get("origin") !== new URL(req.url).origin) {
      return fail("Forbidden", 403);
    }

    // request limit
    const ip = req.headers.get("x-real-ip") ?? "unknown";
    const { success } = await limiter.limit(ip);
    if (!success) return fail("Too many requests", 429);

    // input check
    const body = await req.json().catch(() => null);
    const text = body?.text;
    if (typeof text !== "string" || !text.trim()) return fail("Missing text", 400);
    if (text.length > MAX_CHARS) return fail("Text too long", 413);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return fail("Server not configured", 500);

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          model: "models/text-embedding-004",
          content: { parts: [{ text }] },
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );
    if (!response.ok) return fail("Embedding failed", 502);

    const data = await response.json();
    return NextResponse.json({ embedding: data?.embedding?.values ?? [] });
  } catch (err) {
    console.error("POST /api/embed:", err);
    return fail("Server error", 500);
  }
}