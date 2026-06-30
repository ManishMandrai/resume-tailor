"use client";

import { useState, useCallback, useRef } from "react";
import { AppStep, ResumeData, TemplateId, ATSScore } from "@/src/types/resume";
import { extractTextFromFile } from "@/src/lib/extractText";
import {
  tailorResume,
  suggestTemplate,
  calculateATSScore,
} from "@/src/lib/gemini";
import {
  generateClarifyingQuestions,
  ClarifyingQuestion,
} from "@/src/lib/gemini-clarifying";
import { TEMPLATE_OPTIONS } from "@/src/components/templates";

import Hero from "@/src/components/ui/Hero";
import StepProgress from "@/src/components/ui/StepProgress";
import FileUploadZone from "@/src/components/ui/FileUploadZone";
import JobDescriptionInput from "@/src/components/ui/JobDescriptionInput";
import LoadingSpinner from "@/src/components/ui/LoadingSpinner";
import ErrorBanner from "@/src/components/ui/ErrorBanner";
import TemplateCard from "@/src/components/ui/TemplateCard";
import PDFPreview from "@/src/components/ui/PDFPreview";
import ATSScoreMeter from "@/src/components/ui/ATSScoreMeter";
import CoverLetter from "@/src/components/ui/CoverLetter";
import InterviewPrep from "@/src/components/ui/InterviewPrep";
import ShareCard from "@/src/components/ui/ShareCard";

export default function Home() {
  const [showApp, setShowApp] = useState(false);
  const [step, setStep] = useState<AppStep>("upload");

  // Resume
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>("");

  // JD / role
  const [jobDescription, setJobDescription] = useState<string>("");
  const [jdMode, setJdMode] = useState<"paste" | "describe">("paste");

  // Clarifying questions
  const [clarifyingQuestions, setClarifyingQuestions] = useState<ClarifyingQuestion[]>([]);
  const [clarifyingAnswers, setClarifyingAnswers] = useState<Record<string, string>>({});
  const [showClarifyingModal, setShowClarifyingModal] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Results
  const [tailoredData, setTailoredData] = useState<ResumeData | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("minimal");
  const [suggestedTemplate, setSuggestedTemplate] = useState<TemplateId>("minimal");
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

  // File upload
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

  // Step 1 → clarifying questions modal
  const handleContinueToTailor = useCallback(async () => {
    if (!resumeText) {
      setError("Please upload a resume file first.");
      return;
    }
    if (jobDescription.trim().length < 5) {
      setError("Please paste a job description or describe the role you're targeting.");
      return;
    }
    setError(null);
    setLoadingQuestions(true);

    try {
      const questions = await generateClarifyingQuestions(
        resumeText,
        jobDescription,
        jdMode === "describe"
      );
      setClarifyingQuestions(questions);
      setClarifyingAnswers({});
      if (questions.length > 0) {
        setShowClarifyingModal(true);
      } else {
        // No questions generated — go straight to processing
        await runTailoring({});
      }
    } catch {
      // If question generation fails, skip it silently
      await runTailoring({});
    } finally {
      setLoadingQuestions(false);
    }
  }, [resumeText, jobDescription, jdMode]);

  // Run the actual tailoring
  const runTailoring = useCallback(async (answers: Record<string, string>) => {
    setShowClarifyingModal(false);
    setStep("processing");

    // Append answers to JD/role context so Gemini uses them
    const answersContext = Object.entries(answers)
      .filter(([, v]) => v.trim())
      .map(([id, answer]) => {
        const q = clarifyingQuestions.find((q) => q.id === id);
        return q ? `Q: ${q.question}\nA: ${answer}` : answer;
      })
      .join("\n\n");

    const enrichedJD = answersContext
      ? `${jobDescription}\n\n--- Additional candidate context ---\n${answersContext}`
      : jobDescription;

    try {
      const before = calculateATSScore(resumeText, jobDescription);
      setAtsScoreBefore(before);

      const result = await tailorResume(resumeText, enrichedJD);
      setTailoredData(result);

      const after = calculateATSScore(resumeText, jobDescription, result);
      setAtsScoreAfter(after);

      setSelectedTemplate(suggestedTemplate);
      setStep("template");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to tailor your resume. Please try again."
      );
      setStep("upload");
    }
  }, [resumeText, jobDescription, clarifyingQuestions, suggestedTemplate]);

  const handleSubmitClarifying = useCallback(() => {
    runTailoring(clarifyingAnswers);
  }, [clarifyingAnswers, runTailoring]);

  const handleSkipClarifying = useCallback(() => {
    runTailoring({});
  }, [runTailoring]);

  const handleSelectTemplate = useCallback((id: TemplateId) => {
    setSelectedTemplate(id);
  }, []);

  const handleStartOver = useCallback(() => {
    setStep("upload");
    setResumeFile(null);
    setResumeText("");
    setJobDescription("");
    setJdMode("paste");
    setClarifyingQuestions([]);
    setClarifyingAnswers({});
    setShowClarifyingModal(false);
    setTailoredData(null);
    setAtsScoreBefore(null);
    setAtsScoreAfter(null);
    setError(null);
  }, []);

  const isReadyToTailor = resumeText && jobDescription.trim().length >= 5;

  return (
    <main className="min-h-screen bg-background">
      {!showApp && <Hero onGetStarted={scrollToApp} />}

      <div ref={appSectionRef} className={showApp ? "block" : "hidden"}>
        <div className="border-b border-border bg-surface/50 sticky top-0 z-20 backdrop-blur-md py-6">
          <StepProgress currentStep={step} />
        </div>

        <div className="max-w-3xl mx-auto px-4 py-6">
          {error && (
            <div className="mb-4">
              <ErrorBanner
                message={error}
                onRetry={undefined}
                onDismiss={() => setError(null)}
              />
            </div>
          )}

          {/* ── STEP 1: Upload + JD (combined) ── */}
          {(step === "upload" || step === "describe") && (
            <div className="animate-fade-in space-y-4">
              <div className="text-center">
                <h2 className="text-xl font-bold text-textPrimary mb-1">
                  Let&apos;s tailor your resume
                </h2>
                <p className="text-textSecondary text-xs">
                  Upload your resume and tell us the role — we&apos;ll handle the rest.
                </p>
              </div>

              {/* Upload section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-accent/20 border border-accent text-accent text-[10px] flex items-center justify-center font-semibold shrink-0">
                    1
                  </div>
                  <h3 className="text-xs font-semibold text-textPrimary uppercase tracking-wide">Upload your resume</h3>
                </div>

                <FileUploadZone onFileAccepted={handleFileAccepted} isProcessing={extracting} />

                {extracting && (
                  <div className="flex items-center gap-2 text-textSecondary text-xs">
                    <span className="w-3 h-3 border-2 border-border border-t-accent rounded-full animate-spin" />
                    Extracting text...
                  </div>
                )}

                {resumeText && !extracting && (
                  <div className="rounded-lg bg-surface border border-border px-3 py-2 flex items-center gap-2 animate-slide-up">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-success shrink-0">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-success text-xs font-medium truncate">{resumeFile?.name}</span>
                    <span className="text-textMuted text-xs ml-auto shrink-0">{(resumeText.length / 1000).toFixed(1)}k chars</span>
                  </div>
                )}
              </div>

              {/* JD section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className={`w-5 h-5 rounded-full border text-[10px] flex items-center justify-center font-semibold shrink-0 transition-colors ${
                    resumeText
                      ? "bg-accent/20 border-accent text-accent"
                      : "bg-surface border-border text-textMuted"
                  }`}>
                    2
                  </div>
                  <h3 className={`text-xs font-semibold uppercase tracking-wide transition-colors ${resumeText ? "text-textPrimary" : "text-textMuted"}`}>
                    Add the job you&apos;re targeting
                  </h3>
                </div>

                <div className={`transition-opacity ${resumeText ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
                  <JobDescriptionInput
                    value={jobDescription}
                    onChange={setJobDescription}
                    mode={jdMode}
                    onModeChange={setJdMode}
                  />
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={handleContinueToTailor}
                disabled={!isReadyToTailor || extracting || loadingQuestions}
                className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingQuestions ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing your resume...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" fill="currentColor" />
                    </svg>
                    Tailor My Resume
                  </>
                )}
              </button>
            </div>
          )}

          {/* ── CLARIFYING QUESTIONS MODAL ── */}
          {showClarifyingModal && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl animate-slide-up overflow-hidden">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-border">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 100-16 8 8 0 000 16zm-1-5h2v2h-2v-2zm0-8h2v6h-2V7z" fill="currentColor" className="text-accent" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-textPrimary">Quick questions</h3>
                      <p className="text-xs text-textMuted">Help us write a stronger resume for you</p>
                    </div>
                  </div>
                </div>

                {/* Questions */}
                <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
                  {clarifyingQuestions.map((q) => (
                    <div key={q.id} className="space-y-2">
                      <p className="text-sm font-medium text-textPrimary">{q.question}</p>
                      {q.context && (
                        <p className="text-xs text-textMuted">{q.context}</p>
                      )}
                      <textarea
                        rows={2}
                        placeholder="Type your answer here (or leave blank to skip)..."
                        value={clarifyingAnswers[q.id] || ""}
                        onChange={(e) =>
                          setClarifyingAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        className="w-full resize-none rounded-xl bg-surface border border-border focus:border-accent focus:ring-1 focus:ring-accent/30 outline-none px-4 py-3 text-textPrimary placeholder:text-textMuted text-sm transition-colors"
                      />
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="px-6 pb-6 pt-3 flex gap-3 border-t border-border">
                  <button
                    onClick={handleSkipClarifying}
                    className="px-5 py-3 rounded-xl bg-surface border border-border text-textSecondary text-sm font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                  >
                    Skip
                  </button>
                  <button
                    onClick={handleSubmitClarifying}
                    className="flex-1 py-3 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accentHover transition-colors flex items-center justify-center gap-2"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" fill="currentColor" />
                    </svg>
                    Tailor with my answers
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP: Processing ── */}
          {step === "processing" && (
            <div className="animate-fade-in">
              {/* <LoadingSpinner
                message="Gemini is tailoring your resume..."
                subMessage="Rewriting your summary, matching keywords, and optimizing for ATS"
              /> */}
            </div>
          )}

          {/* ── STEP: Template ── */}
          {step === "template" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">Choose your template</h2>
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
                onClick={() => setStep("preview")}
                className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accentHover transition-colors flex items-center justify-center gap-2"
              >
                Preview Resume
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}

          {/* ── STEP: Preview + Download ── */}
          {step === "preview" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">Your tailored resume</h2>
                <p className="text-textSecondary text-sm">
                  Review the live preview below, then download your ATS-friendly PDF.
                </p>
              </div>

              {atsScoreBefore && atsScoreAfter && (
                <ATSScoreMeter before={atsScoreBefore} after={atsScoreAfter} />
              )}

              {atsScoreBefore && atsScoreAfter && (
                <ShareCard
                  scoreBefore={atsScoreBefore}
                  scoreAfter={atsScoreAfter}
                  jobDescription={jobDescription}
                  candidateName={tailoredData.name}
                  appUrl="https://airesume-xi.vercel.app/"
                />
              )}

              <PDFPreview
                data={tailoredData}
                templateId={selectedTemplate}
                fileNamePrefix={(tailoredData.name || "resume").replace(/\s+/g, "-").toLowerCase()}
              />

              <CoverLetter tailoredData={tailoredData} jobDescription={jobDescription} />

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("template")}
                  className="px-5 py-3.5 rounded-xl bg-surface border border-border text-textSecondary font-medium hover:text-textPrimary hover:border-textMuted transition-colors"
                >
                  Change Template
                </button>
                <button
                  onClick={() => setStep("interview")}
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

          {/* ── STEP: Interview Prep ── */}
          {step === "interview" && tailoredData && (
            <div className="animate-fade-in space-y-6">
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-textPrimary mb-2">Interview Prep</h2>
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