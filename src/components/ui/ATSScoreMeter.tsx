"use client";

import { useEffect, useState, useRef } from "react";
import { ATSScore } from "@/src/types/resume";

interface Props {
  before: ATSScore;
  after: ATSScore;
}

function useAnimatedNumber(target: number, duration = 1200, delay = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame: number;
    const start = performance.now() + delay;
    const animate = (now: number) => {
      if (now < start) {
        frame = requestAnimationFrame(animate);
        return;
      }
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, delay]);
  return value;
}

function ScoreRing({
  score,
  size = 96,
  strokeWidth = 8,
  color,
  delay = 0,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  delay?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const [dashOffset, setDashOffset] = useState(circumference);
  const animated = useAnimatedNumber(score, 1200, delay);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDashOffset(circumference - (score / 100) * circumference);
    }, delay + 50);
    return () => clearTimeout(timer);
  }, [score, circumference, delay]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold text-white tabular-nums">{animated}</span>
      </div>
    </div>
  );
}

function CategoryBar({
  label,
  before,
  after,
  delay,
}: {
  label: string;
  before: number;
  after: number;
  delay: number;
}) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const diff = after - before;
  const isPositive = diff >= 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-gray-500 tabular-nums">{before}%</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-gray-600">
            <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-white font-semibold tabular-nums">{after}%</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
            isPositive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
          }`}>
            {isPositive ? "+" : ""}{diff}
          </span>
        </div>
      </div>
      {/* Before bar */}
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-white/20 rounded-full transition-all duration-1000 ease-out"
          style={{ width: started ? `${before}%` : "0%" }}
        />
      </div>
      {/* After bar */}
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1200 ease-out"
          style={{
            width: started ? `${after}%` : "0%",
            background: "linear-gradient(90deg, #6366f1, #818cf8)",
            transitionDelay: "200ms",
          }}
        />
      </div>
    </div>
  );
}

export default function ATSScoreMeter({ before, after }: Props) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const improvement = after.overall - before.overall;

  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        <h3 className="text-sm font-semibold text-white uppercase tracking-widest">
          ATS Score
        </h3>
      </div>

      {/* Score rings */}
      <div className="flex items-center justify-center gap-8">
        {/* Before */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Before</span>
          {visible && (
            <ScoreRing
              score={before.overall}
              color="rgba(255,255,255,0.25)"
              delay={0}
            />
          )}
          <span className="text-[10px] text-gray-500">Original</span>
        </div>

        {/* Arrow + improvement badge */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-emerald-400">
              <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          {improvement > 0 && (
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              +{improvement} pts
            </span>
          )}
        </div>

        {/* After */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-semibold">After</span>
          {visible && (
            <ScoreRing
              score={after.overall}
              color="#818cf8"
              delay={400}
            />
          )}
          <span className="text-[10px] text-indigo-400/70">AI Tailored</span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/5" />

      {/* Category breakdown */}
      <div className="space-y-4">
        <p className="text-[11px] uppercase tracking-widest text-gray-500 font-semibold">Breakdown</p>
        {visible && (
          <div className="space-y-3">
            <CategoryBar label="Keyword Match"   before={before.keywordMatch}   after={after.keywordMatch}   delay={200} />
            <CategoryBar label="Formatting"      before={before.formatting}     after={after.formatting}     delay={350} />
            <CategoryBar label="Action Verbs"    before={before.actionVerbs}    after={after.actionVerbs}    delay={500} />
            <CategoryBar label="Quantification"  before={before.quantification} after={after.quantification} delay={650} />
          </div>
        )}
      </div>

      {/* Verdict */}
      <div className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2 ${
        after.overall >= 75
          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          : after.overall >= 50
          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
          : "bg-red-500/10 text-red-400 border border-red-500/20"
      }`}>
        <span>
          {after.overall >= 75
            ? "✓ Strong ATS match — this resume should pass automated screening."
            : after.overall >= 50
            ? "⚠ Moderate match — consider adding more keywords from the JD."
            : "✗ Low match — the JD keywords aren't well reflected yet."}
        </span>
      </div>
    </div>
  );
}