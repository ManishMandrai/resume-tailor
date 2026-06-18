"use client";

import { useRef, useState, useCallback } from "react";
import { ATSScore } from "@/src/types/resume";

interface Props {
  scoreBefore: ATSScore;
  scoreAfter: ATSScore;
  jobDescription: string;
  candidateName: string;
  appUrl?: string;
}

// Pull the job title out of the JD text — looks for common patterns
function extractJobTitle(jd: string): string {
  const patterns = [
    /job title[:\s]+([^\n,]{3,50})/i,
    /position[:\s]+([^\n,]{3,50})/i,
    /role[:\s]+([^\n,]{3,50})/i,
    /hiring\s+(?:a\s+|an\s+)?([^\n,]{3,50})/i,
    /looking for\s+(?:a\s+|an\s+)?([^\n,]{3,50})/i,
    /^([A-Z][^\n]{3,40})\n/m,
  ];
  for (const pattern of patterns) {
    const match = jd.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/[()[\]]/g, "").slice(0, 40);
    }
  }
  return "New Role";
}

// ── Off-screen card rendered for capture ────────────────────────────────────

function CardCanvas({
  scoreBefore,
  scoreAfter,
  jobTitle,
  candidateName,
  appUrl,
}: {
  scoreBefore: ATSScore;
  scoreAfter: ATSScore;
  jobTitle: string;
  candidateName: string;
  appUrl: string;
}) {
  const improvement = scoreAfter.overall - scoreBefore.overall;
  const kwDiff = scoreAfter.keywordMatch - scoreBefore.keywordMatch;
  const verbDiff = scoreAfter.actionVerbs - scoreBefore.actionVerbs;
  // Quantification can drop because tailored text is shorter — floor at 0 for display
  const quantDiff = Math.max(0, scoreAfter.quantification - scoreBefore.quantification);

  return (
    <div
      style={{
        width: 600,
        height: 314,
        background: "linear-gradient(135deg, #1a0533 0%, #0f0f2e 40%, #0a1628 100%)",
        borderRadius: 20,
        padding: "32px 36px",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
      }}
    >
      {/* Background glow blobs */}
      <div style={{
        position: "absolute", top: -60, right: -40,
        width: 220, height: 220,
        background: "radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: -40, left: 40,
        width: 160, height: 160,
        background: "radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* TOP ROW — branding + job title */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "0.15em",
            color: "rgba(167,139,250,0.8)", textTransform: "uppercase", marginBottom: 4,
          }}>
            ATS Score — {jobTitle}
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(255,255,255,0.9)" }}>
            {candidateName}&apos;s resume, AI tailored
          </div>
        </div>

        {/* Improvement badge */}
        {improvement > 0 && (
          <div style={{
            background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.1))",
            border: "1px solid rgba(16,185,129,0.4)",
            borderRadius: 100,
            padding: "6px 14px",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <span style={{ fontSize: 13, color: "#34d399", fontWeight: 800 }}>
              +{improvement} pts
            </span>
          </div>
        )}
      </div>

      {/* MIDDLE — score display */}
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {/* Before */}
        <div style={{ textAlign: "center", flex: 1 }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", letterSpacing: "0.12em", marginBottom: 4 }}>
            BEFORE
          </div>
          <div style={{ fontSize: 58, fontWeight: 800, color: "rgba(255,255,255,0.3)", lineHeight: 1 }}>
            {scoreBefore.overall}
          </div>
        </div>

        {/* Arrow */}
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, boxShadow: "0 0 24px rgba(124,58,237,0.5)",
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M13 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* After */}
        <div style={{ textAlign: "center", flex: 1 }}>
          <div style={{ fontSize: 11, color: "rgba(167,139,250,0.8)", letterSpacing: "0.12em", marginBottom: 4 }}>
            AFTER
          </div>
          <div style={{
            fontSize: 58, fontWeight: 800, lineHeight: 1,
            background: "linear-gradient(135deg, #a78bfa, #818cf8)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            {scoreAfter.overall}
          </div>
        </div>
      </div>

      {/* BOTTOM — stat pills + URL */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Stat pills */}
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { label: "Keywords", diff: kwDiff },
            { label: "Verbs",    diff: verbDiff },
            { label: "Numbers",  diff: quantDiff },
          ].map(({ label, diff }) => (
            <div key={label} style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 100,
              padding: "4px 10px",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>
                {label}
              </span>
              <span style={{
                fontSize: 11, fontWeight: 800,
                color: diff > 0 ? "#34d399" : diff < 0 ? "#f87171" : "rgba(255,255,255,0.5)",
              }}>
                {diff > 0 ? `+${diff}` : diff === 0 ? "—" : diff}
              </span>
            </div>
          ))}
        </div>

        {/* App URL */}
        <div style={{
          fontSize: 11, color: "rgba(255,255,255,0.3)",
          fontWeight: 500, letterSpacing: "0.04em",
        }}>
          {appUrl}
        </div>
      </div>
    </div>
  );
}

// ── Main export ──────────────────────────────────────────────────────────────

export default function ShareCard({
  scoreBefore,
  scoreAfter,
  jobDescription,
  candidateName,
  appUrl = "airesume-xi.vercel.app",
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);

  const jobTitle = extractJobTitle(jobDescription);
  const improvement = scoreAfter.overall - scoreBefore.overall;

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,           // 3x = crisp on retina / social
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `${(candidateName || "resume").replace(/\s+/g, "-").toLowerCase()}-ats-score.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Share card export failed:", err);
    } finally {
      setDownloading(false);
    }
  }, [candidateName]);

  const handleCopyLink = useCallback(async () => {
    await navigator.clipboard.writeText(`https://${appUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [appUrl]);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-violet-400">
              <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Share Your Score</h3>
            <p className="text-[11px] text-gray-500">Download as image for LinkedIn / Reddit</p>
          </div>
        </div>

        {/* Preview toggle */}
        <button
          onClick={() => setPreviewVisible((v) => !v)}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors underline underline-offset-2"
        >
          {previewVisible ? "Hide preview" : "Preview card"}
        </button>
      </div>

      <div className="p-6 space-y-5">
        {/* Score summary inline */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-white/30">{scoreBefore.overall}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gray-600">
              <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span
              className="text-3xl font-bold"
              style={{ background: "linear-gradient(135deg, #a78bfa, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
            >
              {scoreAfter.overall}
            </span>
          </div>
          {improvement > 0 && (
            <span className="text-sm font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              +{improvement} point{improvement !== 1 ? "s" : ""} after AI tailoring
            </span>
          )}
          {improvement === 0 && (
            <span className="text-xs text-gray-500">
              Score held — keywords matched but content already strong
            </span>
          )}
        </div>

        {/* Card preview (collapsible) */}
        {previewVisible && (
          <div className="overflow-x-auto rounded-xl">
            <div ref={cardRef} className="inline-block">
              <CardCanvas
                scoreBefore={scoreBefore}
                scoreAfter={scoreAfter}
                jobTitle={jobTitle}
                candidateName={candidateName}
                appUrl={appUrl}
              />
            </div>
          </div>
        )}

        {/* If not previewing, render card off-screen for capture */}
        {!previewVisible && (
          <div
            ref={cardRef}
            style={{ position: "fixed", top: -9999, left: -9999, pointerEvents: "none" }}
            aria-hidden
          >
            <CardCanvas
              scoreBefore={scoreBefore}
              scoreAfter={scoreAfter}
              jobTitle={jobTitle}
              candidateName={candidateName}
              appUrl={appUrl}
            />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          {/* Download PNG */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
          >
            {downloading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Download Image
              </>
            )}
          </button>

          {/* Copy link */}
          <button
            onClick={handleCopyLink}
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
                  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Copy Link
              </>
            )}
          </button>

          {/* LinkedIn share hint */}
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=https://${appUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2]/20 hover:bg-[#0A66C2]/30 text-[#70b5f9] text-sm font-medium transition-colors border border-[#0A66C2]/30"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
              <circle cx="4" cy="4" r="2" />
            </svg>
            Share on LinkedIn
          </a>
        </div>

        {/* Tip */}
        <p className="text-[11px] text-gray-600 leading-relaxed">
          💡 Tip — post the image on LinkedIn with &quot;Built with AI&quot; in the caption. Attach the link in the first comment for better reach.
        </p>
      </div>
    </div>
  );
}