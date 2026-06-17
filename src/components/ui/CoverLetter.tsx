"use client";

import { useState, useCallback } from "react";
import { ResumeData, CoverLetterData } from "@/src/types/resume";
import { generateCoverLetter } from "@/src/lib/gemini";

interface Props {
  tailoredData: ResumeData;
  jobDescription: string;
}

export default function CoverLetter({ tailoredData, jobDescription }: Props) {
  const [coverLetter, setCoverLetter] = useState<CoverLetterData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateCoverLetter(tailoredData, jobDescription);
      setCoverLetter(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate cover letter.");
    } finally {
      setLoading(false);
    }
  }, [tailoredData, jobDescription]);

  const handleCopy = useCallback(async () => {
    if (!coverLetter) return;
    await navigator.clipboard.writeText(coverLetter.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [coverLetter]);

  const handleDownload = useCallback(() => {
    if (!coverLetter) return;
    const blob = new Blob([coverLetter.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(tailoredData.name || "cover-letter").replace(/\s+/g, "-").toLowerCase()}-cover-letter.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [coverLetter, tailoredData.name]);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-indigo-400">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Cover Letter</h3>
            <p className="text-[11px] text-gray-500">AI-written to match this job</p>
          </div>
        </div>
        {coverLetter && (
          <span className="text-[11px] text-gray-500 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
            {coverLetter.wordCount} words
          </span>
        )}
      </div>

      <div className="p-6 space-y-4">
        {/* Not generated yet */}
        {!coverLetter && !loading && (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-indigo-400">
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-300 font-medium">Generate a matching cover letter</p>
              <p className="text-xs text-gray-500 mt-1">Tailored to the job description using your resume</p>
            </div>
            <button
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" fill="currentColor" />
              </svg>
              Generate Cover Letter
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-8 space-y-3">
            <div className="w-10 h-10 mx-auto border-2 border-white/10 border-t-indigo-400 rounded-full animate-spin" />
            <p className="text-sm text-gray-400">Writing your cover letter...</p>
            <p className="text-xs text-gray-600">Matching tone and keywords to the job description</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={handleGenerate}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Generated content */}
        {coverLetter && !loading && (
          <div className="space-y-4">
            {/* Letter display */}
            <div className="rounded-xl bg-white/5 border border-white/10 p-5">
              <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap font-light">
                {coverLetter.content}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors border border-white/10"
              >
                {copied ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-emerald-400">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    Copy Text
                  </>
                )}
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors border border-white/10"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 15V3M12 15l-4-4M12 15l4-4M20 15v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Download .txt
              </button>

              <button
                onClick={handleGenerate}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-gray-400 hover:text-gray-300 text-sm transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12a9 9 0 009 9 9.75 9.75 0 006.74-2.74M3 12a9 9 0 0115-6.71M3 12H6M21 3v6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Regenerate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}