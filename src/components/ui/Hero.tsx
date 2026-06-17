"use client";

interface Props {
  onGetStarted: () => void;
}

export default function Hero({ onGetStarted }: Props) {
  return (
    <div className="relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface border border-border text-xs text-textSecondary mb-8 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-slow" />
          Powered by Gemini AI
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-textPrimary leading-tight mb-6 animate-slide-up">
          Tailor your resume to{" "}
          <span className="text-accent relative">
            any job
            <svg
              className="absolute -bottom-2 left-0 w-full"
              height="8"
              viewBox="0 0 200 8"
              fill="none"
              preserveAspectRatio="none"
            >
              <path d="M1 5.5C40 1.5 160 1.5 199 5.5" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>{" "}
          in 60 seconds
        </h1>

        <p className="text-textSecondary text-lg max-w-2xl mx-auto mb-10 animate-slide-up">
          Upload your resume, paste the job description, and let AI rewrite your
          experience with the right keywords — then download a polished,
          ATS-friendly PDF in the template that fits you best.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up">
          <button
            onClick={onGetStarted}
            className="group relative px-8 py-3.5 rounded-xl bg-accent text-white font-semibold overflow-hidden transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-accent/30"
          >
            <span className="relative z-10 flex items-center gap-2">
              Tailor My Resume
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="transition-transform group-hover:translate-x-0.5">
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
          <p className="text-textMuted text-sm">No login required · Free to use</p>
        </div>

        {/* Feature pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
          {[
            { icon: "upload", label: "Upload PDF/DOCX" },
            { icon: "sparkles", label: "AI Keyword Match" },
            { icon: "layout", label: "4 ATS Templates" },
            { icon: "download", label: "Instant PDF" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface border border-border"
            >
              <FeatureIcon name={f.icon} />
              <span className="text-xs text-textSecondary text-center">{f.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeatureIcon({ name }: { name: string }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none" as const };
  const stroke = { stroke: "#6366f1", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  if (name === "upload")
    return (
      <svg {...common}>
        <path d="M12 16V4M12 4L7 9M12 4l5 5" {...stroke} />
        <path d="M20 16.5v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2" {...stroke} />
      </svg>
    );
  if (name === "sparkles")
    return (
      <svg {...common}>
        <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" fill="#6366f1" />
      </svg>
    );
  if (name === "layout")
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="2" {...stroke} />
        <path d="M3 9h18M9 21V9" {...stroke} />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M12 15V3M12 15l-4-4M12 15l4-4" {...stroke} />
      <path d="M20 15v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4" {...stroke} />
    </svg>
  );
}
