import { supabase } from "@/src/lib/supabase";

export interface ResumeExample {
  id: string;
  content: string;
  category: string | null;
}

async function embedText(text: string): Promise<number[]> {
  const response = await fetch("/api/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate embedding for retrieval.");
  }

  const data = await response.json();
  return data.embedding as number[];
}

// Retrieves the top N strongest resume bullet examples relevant to a job
// description, to ground the tailoring prompt in real, proven phrasing
// instead of relying purely on the model's own generation.
export async function retrieveRelevantExamples(
  jobDescription: string,
  matchCount = 5
): Promise<ResumeExample[]> {
  try {
    const queryEmbedding = await embedText(jobDescription);

    const { data, error } = await supabase.rpc("match_documents", {
      query_embedding: queryEmbedding,
      match_count: matchCount,
    });

    if (error) {
      console.error("match_documents error:", error);
      return [];
    }

    return (data as ResumeExample[]) || [];
  } catch (err) {
    // Retrieval is an enhancement, not a hard dependency — if it fails,
    // fall back to tailoring without examples rather than breaking the flow.
    console.error("retrieveRelevantExamples failed:", err);
    return [];
  }
}
