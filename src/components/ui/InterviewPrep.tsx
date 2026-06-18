"use client";

import { useState, useCallback } from "react";
import { ResumeData, InterviewQuestion } from "@/src/types/resume";
import { generateInterviewQuestions } from "@/src/lib/gemini";

interface Props {
  tailoredData: ResumeData;
  jobDescription: string;
}

const CATEGORY_CONFIG: Record<
  InterviewQuestion["category"],
  { label: string; color: string; bg: string; border: string }
> = {
  behavioral: {
    label: "Behavioral",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  technical: {
    label: "Technical",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
  },
  situational: {
    label: "Situational",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  "role-specific": {
    label: "Role-Specific",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
};

const CATEGORY_RGB: Record<InterviewQuestion["category"], [number, number, number]> = {
  behavioral: [139, 92, 246],
  technical: [34, 211, 238],
  situational: [251, 191, 36],
  "role-specific": [52, 211, 153],
};

function QuestionCard({
  q,
  index,
}: {
  q: InterviewQuestion;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = CATEGORY_CONFIG[q.category];

  return (
    <div
      className="rounded-xl border border-white/10 bg-white/5 overflow-hidden transition-all duration-200 hover:border-white/20"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Question row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left px-5 py-4 flex items-start gap-4"
      >
        {/* Index */}
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-white/10 text-white text-xs font-bold flex items-center justify-center mt-0.5">
          {index + 1}
        </span>

        <div className="flex-1 space-y-2 min-w-0">
          {/* Category badge */}
          <span
            className={`inline-flex items-center text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}
          >
            {cfg.label}
          </span>
          {/* Question text */}
          <p className="text-sm text-gray-200 leading-relaxed">{q.question}</p>
        </div>

        {/* Expand chevron */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className={`flex-shrink-0 text-gray-500 mt-1 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Expanded answer hints */}
      {expanded && (
        <div className="px-5 pb-5 space-y-3 border-t border-white/5 pt-4">
          {/* Resume bullet to use */}
          <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-4 py-3 space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">
              Use This From Your Resume
            </p>
            <p className="text-xs text-gray-300 leading-relaxed italic">
              &ldquo;{q.resumeBullet}&rdquo;
            </p>
          </div>

          {/* Answer tip */}
          <div className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
              Answer Tip
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">{q.tip}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterviewPrep({ tailoredData, jobDescription }: Props) {
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<InterviewQuestion["category"] | "all">("all");
  const [downloading, setDownloading] = useState(false);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateInterviewQuestions(tailoredData, jobDescription);
      setQuestions(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate questions.");
    } finally {
      setLoading(false);
    }
  }, [tailoredData, jobDescription]);

  const handleDownloadPDF = useCallback(async () => {
    if (!questions) return;
    setDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });

      const W = 210;
      const margin = 18;
      const maxW = W - margin * 2;
      let y = 20;

      const addText = (
        text: string,
        size: number,
        color: [number, number, number],
        bold = false,
        lineH = 6
      ) => {
        doc.setFontSize(size);
        doc.setTextColor(...color);
        doc.setFont("helvetica", bold ? "bold" : "normal");
        const lines = doc.splitTextToSize(text, maxW);
        lines.forEach((line: string) => {
          if (y > 272) {
            doc.addPage();
            y = 20;
          }
          doc.text(line, margin, y);
          y += lineH;
        });
      };

      // Header bar
      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, W, 30, "F");
      doc.setFontSize(17);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("Interview Prep Questions", margin, 13);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${questions.length} questions tailored to your resume  •  airesume-xi.vercel.app`,
        margin,
        23
      );
      y = 40;

      questions.forEach((q, i) => {
        if (y > 255) {
          doc.addPage();
          y = 20;
        }

        // Category color bar
        const catRgb = CATEGORY_RGB[q.category] ?? ([150, 150, 150] as [number, number, number]);
        doc.setFillColor(...catRgb);
        doc.roundedRect(margin, y - 4, maxW, 7.5, 1.5, 1.5, "F");
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text(
          `Q${i + 1}  •  ${CATEGORY_CONFIG[q.category].label.toUpperCase()}`,
          margin + 3,
          y + 0.8
        );
        y += 11;

        // Question
        addText(q.question, 10.5, [20, 20, 35], true, 5.5);
        y += 3;

        // Resume bullet label
        addText("Use from your resume:", 7.5, [99, 102, 241], true, 4.5);
        // Resume bullet box background
        const bulletLines = doc.splitTextToSize(`"${q.resumeBullet}"`, maxW - 6);
        const bulletH = bulletLines.length * 5 + 5;
        doc.setFillColor(238, 237, 255);
        doc.roundedRect(margin, y - 2, maxW, bulletH, 2, 2, "F");
        doc.setFontSize(8.5);
        doc.setTextColor(60, 60, 100);
        doc.setFont("helvetica", "italic");
        bulletLines.forEach((line: string) => {
          if (y > 272) { doc.addPage(); y = 20; }
          doc.text(line, margin + 3, y + 3);
          y += 5;
        });
        y += 4;

        // Tip label
        addText("Answer Tip:", 7.5, [110, 110, 125], true, 4.5);
        addText(q.tip, 8.5, [90, 90, 105], false, 5);
        y += 7;

        // Divider
        if (i < questions.length - 1) {
          doc.setDrawColor(220, 220, 235);
          doc.setLineWidth(0.3);
          doc.line(margin, y - 3, W - margin, y - 3);
        }
      });

      // Footer
      const totalPages = (doc as any).internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFontSize(7.5);
        doc.setTextColor(160, 160, 170);
        doc.setFont("helvetica", "normal");
        doc.text(
          `Generated by AI Resume Tailor  •  https://airesume-xi.vercel.app/  •  Page ${p} of ${totalPages}`,
          margin,
          290
        );
      }

      doc.save("interview-prep.pdf");
    } catch (e) {
      console.error("PDF generation failed:", e);
    } finally {
      setDownloading(false);
    }
  }, [questions]);

  const filtered = questions
    ? filter === "all"
      ? questions
      : questions.filter((q) => q.category === filter)
    : [];

  const categories = questions
    ? ([
        "all",
        ...new Set(questions.map((q) => q.category)),
      ] as (InterviewQuestion["category"] | "all")[])
    : [];

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-violet-400"
                >
                  <path
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h2 className="text-base font-semibold text-white">Interview Prep</h2>
            </div>
            <p className="text-sm text-gray-400">
              {questions
                ? `${questions.length} questions tailored to this role — tap any to see your answer hook.`
                : "AI generates questions specific to your resume and this job. Each comes with a bullet from your resume to anchor your answer."}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {!questions && !loading && (
              <button
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z"
                    fill="currentColor"
                  />
                </svg>
                Generate
              </button>
            )}

            {questions && !loading && (
              <>
                <button
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-gray-400 hover:text-white text-xs font-medium transition-colors border border-white/10"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12a9 9 0 009 9 9.75 9.75 0 006.74-2.74M3 12a9 9 0 0115-6.71M3 12H6M21 3v6h-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  Regenerate
                </button>

                <button
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-medium transition-colors border border-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloading ? (
                    <div className="w-3 h-3 border border-emerald-400/40 border-t-emerald-400 rounded-full animate-spin" />
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {downloading ? "Saving..." : "Save PDF"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-10 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-white/10 border-t-violet-400 rounded-full animate-spin" />
          <div className="text-center space-y-1">
            <p className="text-sm text-gray-300 font-medium">
              Generating your questions...
            </p>
            <p className="text-xs text-gray-600">
              Analyzing the JD and mapping to your experience
            </p>
          </div>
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

      {/* Questions list */}
      {questions && !loading && (
        <div className="space-y-4">
          {/* Category filter pills */}
          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isAll = cat === "all";
                const cfg = isAll ? null : CATEGORY_CONFIG[cat];
                const isActive = filter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                      isActive
                        ? isAll
                          ? "bg-white/15 text-white border-white/30"
                          : `${cfg!.bg} ${cfg!.color} ${cfg!.border}`
                        : "bg-white/5 text-gray-500 border-white/10 hover:border-white/20 hover:text-gray-300"
                    }`}
                  >
                    {isAll ? "All" : cfg!.label}
                    {!isAll && (
                      <span className="ml-1.5 opacity-60">
                        {questions.filter((q) => q.category === cat).length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Question cards */}
          <div className="space-y-3">
            {filtered.map((q, i) => (
              <QuestionCard key={i} q={q} index={i} />
            ))}
          </div>

          {/* Bottom tip */}
          <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-start gap-3">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              className="text-gray-500 mt-0.5 shrink-0"
            >
              <path
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <p className="text-xs text-gray-500 leading-relaxed">
              Use the STAR method (Situation, Task, Action, Result) for
              behavioral questions. Each answer should take 90–120 seconds.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}