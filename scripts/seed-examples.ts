// Run with: npx tsx scripts/seed-examples.ts
// One-off admin script — reads GEMINI_API_KEY and Supabase creds directly
// from .env.local. Not part of the app's runtime, safe to run locally.

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Fill this in with your own real, honest resume bullets — the ones you
// already locked in for your 4 tailored resumes. Tag each with a category
// so retrieval can (later, optionally) filter by role type.
const examples: { content: string; category: string }[] = [
  {
    content:
      "Built a freelance consultancy website with React and Tailwind CSS that increased form submissions by 30%",
    category: "frontend",
  },
  {
    content:
      "Integrated Firebase authentication and form validation, cutting invalid submissions by 36%",
    category: "frontend",
  },
  {
    content:
      "Designed a reusable component system that sped up page builds and kept the codebase clean for client handoff",
    category: "frontend",
  },
  {
    content:
      "Built an internal automation tool at BoomX Media to reduce repetitive manual work across the operations team",
    category: "ai-integration",
  },
  {
    content:
      "Automated job applications end-to-end with Puppeteer, applying to 100+ listings in 10-15 minutes with dedupe and human-like throttling",
    category: "ai-integration",
  },
  // Add more of your real bullets here before running.
];

async function embed(text: string): Promise<number[]> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/text-embedding-004",
        content: { parts: [{ text }] },
      }),
    }
  );
  if (!res.ok) throw new Error(`Embedding failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.embedding.values as number[];
}

async function main() {
  console.log(`Seeding ${examples.length} examples...`);

  for (const ex of examples) {
    const embedding = await embed(ex.content);
    const { error } = await supabase
      .from("resume_examples")
      .insert({ content: ex.content, category: ex.category, embedding });

    if (error) {
      console.error(`Failed to insert: "${ex.content.slice(0, 40)}..."`, error);
    } else {
      console.log(`✓ Seeded: "${ex.content.slice(0, 60)}..."`);
    }
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
