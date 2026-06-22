"use client";

import { useState, useCallback, useRef } from "react";
import { AppStep, ResumeData, TemplateId, ATSScore } from "@/src/types/resume";
import { extractTextFromFile } from "@/src/lib/extractText";
import { tailorResume, suggestTemplate, calculateATSScore } from "@/src/lib/gemini";
import { TEMPLATE_OPTIONS } from "@/src/components/templates";

import Hero from "@/src/components/ui/Hero";
import StepProgress from "@/src/components/ui/StepProgress";
import FileUploadZone from "@/src/components/ui/FileUploadZone";
import JobDescriptionInput from "@/src/components/ui/JobDescriptionInput";
import LoadingSpinner from "@/src/components/ui/LoadingSpinner";
import ErrorBanner from "@/src/components/ui/ErrorBanner";
import TemplateCard from "@/src/components/ui/TemplateCard";
import ATSScoreMeter from "@/src/components/ui/ATSScoreMeter";
import CoverLetter from "@/src/components/ui/CoverLetter";
import ShareCard from "@/src/components/ui/ShareCard";
import dynamic from "next/dynamic";

// Dynamic imports for heavy components
const PDFPreview = dynamic(() => import("@/src/components/ui/PDFPreview"), { ssr: false });
const InterviewPrep = dynamic(() => import("@/src/components/ui/InterviewPrep"), { ssr: false });

export default function Home() {
  const [showApp, setShowApp] = useState(false);
  const [step, setStep] = useState<AppStep>("upload");

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");

  const [tailoredData, setTailoredData] = useState<ResumeData | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("minimal");
  const [suggestedTemplate, setSuggestedTemplate] = useState<TemplateId>("minimal");

  // ATS scores — calculated client-side, no extra API call
  const [atsScoreBefore, setAtsScoreBefore] = useState<ATSScore | null>(null);
  const [atsScoreAfter, setAtsScoreAfter] = useState<ATSScore | null>(null);

  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const appSectionRef = useRef<HTMLDivElement>(null);

  const scrollToApp = useCallback(() => {
    setShowApp(true);
    setTimeout(() => {
      appSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }, []);

  // Step 1: File upload + extraction
  const handleFileAccepted = useCallback(async (file: File) => {
    setError(null);
    setExtracting(true);
    setResumeFile(file);
    try {
      const text = await extractTextFromFile(file);
      setResumeText(text);
      setSuggestedTemplate(suggestTemplate(text));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to read your resume file. Please try a different file."
      );
      setResumeFile(null);
      setResumeText("");
    } finally {
      setExtracting(false);
    }
  }, []);

  const goToDescribeStep = useCallback(() => {
    if (!resumeText) {
      setError("Please upload a resume file first.");
      return;
    }
    setError(null);
    setStep("describe");
  }, [resumeText]);

  // Step 2 -> 3: Run Gemini tailoring + calculate ATS scores
  const handleTailorResume = useCallback(async () => {
    if (jobDescription.trim().length < 20) {
      setError("Please paste a more complete job description.");
      return;
    }
    setError(null);
    setStep("processing");
    try {
      // Calculate "before" score using original resume text
      const before = calculateATSScore(resumeText, jobDescription);
      setAtsScoreBefore(before);

      const result = await tailorResume(resumeText, jobDescription);
      setTailoredData(result);

      // "After" score — pass structured ResumeData as 3rd arg so formatting
      // signals are read from real fields (email, phone, linkedin, etc.)
      // rather than a reconstructed flat string that strips contact info.
      // Pass resumeText so quantification uses original numbers as floor
      const after = calculateATSScore(resumeText, jobDescription, result);
      setAtsScoreAfter(after);

      setSelectedTemplate(suggestedTemplate);
      setStep("template");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to tailor your resume. Please try again."
      );
      setStep("describe");
    }
  }, [resumeText, jobDescription, suggestedTemplate]);

  const handleRetryTailor = useCallback(() => {
    setError(null);
    handleTailorResume();
  }, [handleTailorResume]);

  const handleSelectTemplate = useCallback((id: TemplateId) => {
    setSelectedTemplate(id);
  }, []);

  const goToPreview = useCallback(() => {
    setStep("preview");
  }, []);

  const goToInterview = useCallback(() => {
    setStep("interview");
  }, []);

  const handleStartOver = useCallback(() => {
    setStep("upload");
    setResumeFile(null);
    setResumeText("");
    setJobDescription("");
    setTailoredData(null);
    setAtsScoreBefore(null);
    setAtsScoreAfter(null);
    setError(null);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      {/* Hero / Landing */}
      {!showApp && <Hero onGetStarted={scrollToApp} />}

      {/* App Section */}
      <div ref={appSectionRef} className={showApp ? "block" : "hidden"}>
        <div className="border-b border-border bg-surface/50 sticky top-0 z-20 backdrop-blur-md py-6">
          <StepProgress currentStep={step} />
        </div>

        <div className="max-w-3xl mx-auto px-4 py-12">
          {error && (
            <div className="mb-6">
              <ErrorBanner
                message={error}
                onRetry={step === "describe" ? handleRetryTailor : undefined}
                onDismiss={() => setError(null)}
              />
            </div>
          )}

          {/* STEP: Upload */}
          {step === "upload" && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">
                  Upload your resume
                </h2>
                <p className="text-textSecondary text-sm">
                  We&apos;ll extract the text content — nothing is uploaded to a server or stored.
                </p>
              </div>

              <FileUploadZone onFileAccepted={handleFileAccepted} isProcessing={extracting} />

              {extracting && (
                <div className="flex items-center justify-center gap-2 text-textSecondary text-sm">
                  <span className="w-4 h-4 border-2 border-border border-t-accent rounded-full animate-spin" />
                  Extracting text from your file...
                </div>
              )}

              {resumeText && !extracting && (
                <div className="rounded-xl bg-surface border border-border p-4 animate-slide-up">
                  <div className="flex items-center gap-2 text-success text-sm mb-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Text extracted successfully ({resumeText.length.toLocaleString()} characters)
                  </div>
                  <p className="text-textMuted text-xs line-clamp-3">{resumeText.slice(0, 240)}...</p>
                </div>
              )}

              <button
                onClick={goToDescribeStep}
                disabled={!resumeText || extracting}
                className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}

          {/* STEP: Describe (paste JD) */}
          {step === "describe" && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">
                  Paste the job description
                </h2>
                <p className="text-textSecondary text-sm">
                  Gemini will match your resume&apos;s language and skills to this posting.
                </p>
              </div>

              <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("upload")}
                  className="px-5 py-3.5 rounded-xl bg-surface border border-border text-textSecondary font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleTailorResume}
                  disabled={jobDescription.trim().length < 20}
                  className="flex-1 py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" fill="currentColor" />
                  </svg>
                  Tailor My Resume
                </button>
              </div>
            </div>
          )}

          {/* STEP: Processing */}
          {step === "processing" && (
            <div className="animate-fade-in">
              <LoadingSpinner
                message="Gemini is tailoring your resume..."
                subMessage="Rewriting your summary, matching keywords, and optimizing for ATS"
              />
            </div>
          )}

          {/* STEP: Template selection */}
          {step === "template" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">
                  Choose your template
                </h2>
                <p className="text-textSecondary text-sm">
                  Based on your resume style, we suggest one below — but pick whichever fits.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {TEMPLATE_OPTIONS.map((tpl) => (
                  <TemplateCard
                    key={tpl.id}
                    template={tpl}
                    selected={selectedTemplate === tpl.id}
                    suggested={suggestedTemplate === tpl.id}
                    onSelect={() => handleSelectTemplate(tpl.id)}
                  />
                ))}
              </div>

              <button
                onClick={goToPreview}
                className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors flex items-center justify-center gap-2"
              >
                Preview Resume
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}

          {/* STEP: Preview + Download */}
          {step === "preview" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">
                  Your tailored resume
                </h2>
                <p className="text-textSecondary text-sm">
                  Review the live preview below, then download your ATS-friendly PDF.
                </p>
              </div>

              {/* ── ATS Score Before/After ── */}
              {atsScoreBefore && atsScoreAfter && (
                <ATSScoreMeter before={atsScoreBefore} after={atsScoreAfter} />
              )}

              {/* ── Share Card ── */}
              {atsScoreBefore && atsScoreAfter && (
                <ShareCard
                  scoreBefore={atsScoreBefore}
                  scoreAfter={atsScoreAfter}
                  jobDescription={jobDescription}
                  candidateName={tailoredData.name}
                  appUrl="https://airesume-xi.vercel.app/"
                />
              )}

              {/* ── PDF Preview + Download ── */}
              <PDFPreview
                data={tailoredData}
                templateId={selectedTemplate}
                fileNamePrefix={(tailoredData.name || "resume").replace(/\s+/g, "-").toLowerCase()}
              />

              {/* ── Cover Letter ── */}
              <CoverLetter tailoredData={tailoredData} jobDescription={jobDescription} />

              {/* ── Navigation ── */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("template")}
                  className="px-5 py-3.5 rounded-xl bg-surface border border-border text-textSecondary font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                >
                  Change Template
                </button>
                <button
                  onClick={goToInterview}
                  className="flex-1 py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors flex items-center justify-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Prep for Interview
                </button>
              </div>
            </div>
          )}

          {/* STEP: Interview Prep */}
          {step === "interview" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">
                  Interview Prep
                </h2>
                <p className="text-textSecondary text-sm">
                  Questions tailored to this job + your resume. Each one maps to a bullet you can use as an answer.
                </p>
              </div>

              <InterviewPrep tailoredData={tailoredData} jobDescription={jobDescription} />

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("preview")}
                  className="px-5 py-3.5 rounded-xl bg-surface border border-border text-textSecondary font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                >
                  Back to Resume
                </button>
                <button
                  onClick={handleStartOver}
                  className="flex-1 py-3.5 rounded-xl bg-surface border border-border text-textSecondary font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                >
                  Tailor Another Resume
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}