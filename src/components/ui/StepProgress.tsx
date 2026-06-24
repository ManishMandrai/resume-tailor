"use client";

import { AppStep } from "@/src/types/resume";

const STEPS: { id: AppStep; label: string }[] = [
    { id: "upload", label: "Upload" },
    { id: "describe", label: "Job Description" },
    { id: "processing", label: "AI Tailoring" },
    { id: "template", label: "Template" },
    { id: "preview", label: "Download" },
    { id: "interview", label: "Interview Prep" },
];

interface Props {
    currentStep: AppStep;
}

export default function StepProgress({ currentStep }: Props) {
    const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

    return (
        <div className="w-full max-w-3xl mx-auto px-4">
            <div className="flex items-center">
                {STEPS.map((step, i) => {
                    const isComplete = i < currentIndex;
                    const isCurrent = i === currentIndex;

                    return (
                        <div key={step.id} className="flex items-center flex-1 last:flex-none">
                            <div className="flex flex-col items-center gap-2">
                                <div
                                    className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold transition-all duration-300 shrink-0
                    ${isComplete
                                            ? "bg-accent text-white"
                                            : isCurrent
                                                ? "bg-accent/20 text-accent border-2 border-accent"
                                                : "bg-surface text-textMuted border border-border"
                                        }`}
                                >
                                    {isComplete ? (
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                            <path
                                                d="M20 6L9 17l-5-5"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    ) : (
                                        i + 1
                                    )}
                                </div>
                                <span
                                    className={`text-[10px] sm:text-xs whitespace-nowrap transition-colors ${isCurrent ? "text-textPrimary font-medium" : "text-textMuted"
                                        }`}
                                >
                                    {step.label}
                                </span>
                            </div>
                            {i < STEPS.length - 1 && (
                                <div
                                    className={`flex-1 h-[2px] mx-1 sm:mx-2 mb-5 transition-colors duration-300 ${isComplete ? "bg-accent" : "bg-border"
                                        }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}


