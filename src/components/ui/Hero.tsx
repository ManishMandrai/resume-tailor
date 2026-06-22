"use client";

import { useEffect, useState } from "react";

interface Props {
    onGetStarted: () => void;
}

const BADGES = [
    {
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                <path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        label: "ATS Score",
        color: "text-violet-400",
        bg: "bg-violet-500/10",
        border: "border-violet-500/20",
    },
    {
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        label: "Cover Letter",
        color: "text-indigo-400",
        bg: "bg-indigo-500/10",
        border: "border-indigo-500/20",
    },
    {
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        label: "Interview Prep",
        color: "text-fuchsia-400",
        bg: "bg-fuchsia-500/10",
        border: "border-fuchsia-500/20",
    },
    {
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M3 9h18M9 21V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        label: "4 Templates",
        color: "text-cyan-400",
        bg: "bg-cyan-500/10",
        border: "border-cyan-500/20",
    },
];

function useCountUp(target: number, duration = 1200, delay = 400) {
    const [count, setCount] = useState(target - 55);
    useEffect(() => {
        const timeout = setTimeout(() => {
            const start = target - 55;
            const steps = 40;
            const stepVal = (target - start) / steps;
            let current = start;
            let step = 0;
            const interval = setInterval(() => {
                step++;
                current = Math.min(Math.round(start + stepVal * step), target);
                setCount(current);
                if (step >= steps) clearInterval(interval);
            }, duration / steps);
            return () => clearInterval(interval);
        }, delay);
        return () => clearTimeout(timeout);
    }, [target, duration, delay]);
    return count;
}

export default function Hero({ onGetStarted }: Props) {
    const afterScore = useCountUp(89);

    return (
        <section
            className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center px-4 py-12"
            style={{ background: "#0c0c10" }}
        >
            {/* Ambient glows */}
            <div
                className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full opacity-30"
                style={{ background: "radial-gradient(ellipse at center, #5b4fe840 0%, transparent 70%)" }}
            />
            <div
                className="pointer-events-none absolute bottom-0 left-1/4 w-64 h-64 rounded-full opacity-20"
                style={{ background: "radial-gradient(circle, #7c6fef30 0%, transparent 70%)" }}
            />
            <div
                className="pointer-events-none absolute top-1/3 right-1/4 w-48 h-48 rounded-full opacity-15"
                style={{ background: "radial-gradient(circle, #a78bfa20 0%, transparent 70%)" }}
            />

            {/* Subtle grid */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.025]"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)`,
                    backgroundSize: "48px 48px",
                }}
            />

            <div className="relative w-full max-w-4xl mx-auto flex flex-col items-center text-center gap-8">

                {/* Social proof pill */}
                <div
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium text-violet-300 border border-violet-500/20"
                    style={{ background: "rgba(124,58,237,0.08)" }}
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                    Free · No login · Used by developers worldwide
                </div>

                {/* Headline */}
                <div className="flex flex-col items-center gap-5">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight text-white">
                        Stop sending the{" "}
                        <span className="relative inline-block">
                            <span
                                className="relative z-10"
                                style={{
                                    background: "linear-gradient(135deg, #a78bfa 0%, #7c6fef 50%, #6366f1 100%)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                }}
                            >
                                same resume
                            </span>
                            <svg
                                className="absolute -bottom-1 left-0 w-full"
                                height="6"
                                viewBox="0 0 300 6"
                                fill="none"
                                preserveAspectRatio="none"
                            >
                                <path
                                    d="M2 4C50 1 100 5 150 2.5C200 0 250 4.5 298 2"
                                    stroke="#7c6fef"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    opacity="0.6"
                                />
                            </svg>
                        </span>
                        <br className="hidden sm:block" />
                        {" "}to every job
                    </h1>

                    <p className="text-base sm:text-lg text-white/20 max-w-xl leading-relaxed">
                        Your resume is getting rejected before anyone reads it. Fix that in 60 seconds.
                    </p>
                </div>

                {/* ATS Score card with animated count-up */}
                <div
                    className="w-full max-w-sm rounded-2xl p-5 flex items-center gap-5"
                    style={{
                        background: "rgba(139,124,248,0.07)",
                        border: "0.5px solid rgba(139,124,248,0.2)",
                    }}
                >
                    {/* Before */}
                    <div className="flex-1 text-center">
                        <div className="text-[11px] uppercase tracking-widest text-white/25 mb-1">Your score</div>
                        <div className="text-5xl font-black text-white/20 leading-none">34</div>
                    </div>

                    {/* Arrow + label */}
                    <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                        <div
                            className="w-9 h-9 rounded-full flex items-center justify-center"
                            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12h14M13 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5">
                            +55 pts
                        </span>
                    </div>

                    {/* After — animated */}
                    <div className="flex-1 text-center">
                        <div className="text-[11px] uppercase tracking-widest text-violet-400/60 mb-1">After AI</div>
                        <div
                            className="text-5xl font-black leading-none tabular-nums"
                            style={{
                                background: "linear-gradient(135deg, #a78bfa, #818cf8)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            {afterScore}
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                    <button
                        onClick={onGetStarted}
                        className="group relative w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-base text-white overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                        style={{
                            background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 50%, #8b5cf6 100%)",
                            boxShadow: "0 0 40px rgba(139,92,246,0.4), 0 4px 16px rgba(0,0,0,0.4)",
                        }}
                    >
                        <span className="relative z-10">
                            Fix My Resume Now →
                        </span>
                        <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{ background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)" }}
                        />
                    </button>
                    <div className="flex items-center gap-2 text-sm text-white/25">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Free · No login required
                    </div>
                </div>

                {/* Feature badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl">
                    {BADGES.map((b) => (
                        <div
                            key={b.label}
                            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border ${b.bg} ${b.border} ${b.color} hover:opacity-80 transition-opacity`}
                        >
                            <span className="flex-shrink-0">{b.icon}</span>
                            <span className="text-xs font-semibold whitespace-nowrap">{b.label}</span>
                        </div>
                    ))}
                </div>

                {/* Step strip */}
                <div className="flex items-center text-[11px] text-white/30 flex-wrap justify-center gap-y-2">
                    {["Upload resume", "Paste job description", "AI rewrites", "Download PDF"].map((step, i, arr) => (
                        <span key={step} className="flex items-center gap-2">
                            <span className="flex items-center gap-1.5">
                                <span
                                    className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                                    style={{ background: "rgba(124,111,239,0.2)", color: "#9488f0" }}
                                >
                                    {i + 1}
                                </span>
                                {step}
                            </span>
                            {i < arr.length - 1 && (
                                <span className="text-white/15 mx-1">›</span>
                            )}
                        </span>
                    ))}
                </div>

            </div>
        </section>
    );
}