"use client";

import { useState, useEffect, useCallback } from "react";
import { ResumeData, TemplateId } from "@/src/types/resume";
import { TEMPLATE_COMPONENTS } from "@/src/components/templates";

function PreviewSkeleton() {
  return (
    <div className="w-full h-[70vh] flex items-center justify-center bg-[#f0f0f0] rounded-xl">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-border border-t-accent rounded-full animate-spin" />
        <p className="text-sm text-textMuted">Rendering preview...</p>
      </div>
    </div>
  );
}

interface Props {
  data: ResumeData;
  templateId: TemplateId;
  fileNamePrefix?: string;
}

export default function PDFPreview({ data, templateId, fileNamePrefix = "resume" }: Props) {
  const [mounted, setMounted] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const TemplateComponent = TEMPLATE_COMPONENTS[templateId];
  const fileName = `${fileNamePrefix}-${templateId}-tailored.pdf`;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate the PDF blob client-side whenever data/template changes.
  const generatePdf = useCallback(async () => {
    setGenerating(true);
    setGenError(null);
    try {
      const { pdf } = await import("@react-pdf/renderer");
      const blob = await pdf(<TemplateComponent data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      setPdfUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return url;
      });
    } catch (err) {
      setGenError(
        err instanceof Error ? err.message : "Failed to generate PDF preview."
      );
    } finally {
      setGenerating(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, templateId]);

  useEffect(() => {
    if (!mounted) return;
    generatePdf();
    // Revoke the object URL on unmount to avoid memory leaks.
    return () => {
      setPdfUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return null;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, generatePdf]);

  const handleDownload = useCallback(() => {
    if (!pdfUrl) return;
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [pdfUrl, fileName]);

  if (!mounted) return <PreviewSkeleton />;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="w-full rounded-xl overflow-hidden border border-border bg-[#f0f0f0] h-[70vh] relative">
        {pdfUrl ? (
          <iframe
            src={`${pdfUrl}#toolbar=0`}
            title="Resume PDF preview"
            className="w-full h-full border-none"
          />
        ) : (
          <PreviewSkeleton />
        )}
        {generating && pdfUrl && (
          <div className="absolute top-3 right-3 flex items-center gap-2 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full">
            <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Updating...
          </div>
        )}
      </div>

      {genError && (
        <div className="flex items-center gap-3 bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-sm">
          <span className="text-error flex-1">
            Couldn&apos;t generate the PDF preview: {genError}
          </span>
          <button
            onClick={generatePdf}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-error/20 text-error hover:bg-error/30 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <button
          onClick={handleDownload}
          disabled={!pdfUrl || generating}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {generating && !pdfUrl ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Preparing PDF...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 15V3M12 15l-4-4M12 15l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M20 15v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Download PDF
            </>
          )}
        </button>

        {pdfUrl && !genError && (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-textSecondary hover:text-textPrimary transition-colors underline underline-offset-2"
          >
            Open in new tab (fallback)
          </a>
        )}
      </div>
    </div>
  );
}
