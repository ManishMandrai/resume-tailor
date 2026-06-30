"use client";

function ShimmerBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg bg-white/[0.06] ${className}`}>
      <div
        className="absolute inset-0 -translate-x-full animate-shimmer"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)",
        }}
      />
    </div>
  );
}

// Mirrors TemplateCard.tsx exactly: rounded-2xl border-2 → aspect-[3/4] image area
// (p-3 padding, #f5f5f5 bg) → p-4 border-t footer with title + suggested badge.
function TemplateCardSkeleton() {
  return (
    <div className="relative rounded-2xl border-2 border-border bg-surface overflow-hidden flex flex-col">
      {/* Suggested badge placeholder — matches absolute top-3 right-3 on real card */}
      <div className="absolute top-3 right-3 z-10">
        <ShimmerBlock className="w-[72px] h-[22px] rounded-full" />
      </div>

      {/* Image area — exact aspect-[3/4] + p-3 + #f5f5f5 bg from real card */}
      <div className="aspect-[3/4] bg-[#f5f5f5] p-3">
        <div className="w-full h-full rounded shadow-sm bg-white p-5 flex flex-col gap-3">
          <div className="h-[10px] w-3/5 bg-black/10 rounded-sm" />
          <div className="h-[4px] w-4/5 bg-black/[0.08] rounded-sm" />
          <div className="h-[2px] w-full bg-black/[0.06] rounded-sm mt-1" />
          <div className="h-[6px] w-2/5 bg-black/10 rounded-sm mt-3" />
          <div className="space-y-1.5">
            <div className="h-[3px] w-full bg-black/[0.08] rounded-sm" />
            <div className="h-[3px] w-5/6 bg-black/[0.08] rounded-sm" />
          </div>
          <div className="h-[6px] w-2/5 bg-black/10 rounded-sm mt-2" />
          <div className="space-y-1.5">
            <div className="h-[3px] w-full bg-black/[0.08] rounded-sm" />
            <div className="h-[3px] w-4/6 bg-black/[0.08] rounded-sm" />
          </div>
        </div>
      </div>

      {/* Footer — exact p-4 border-t structure from real card */}
      <div className="p-4 border-t border-border flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <ShimmerBlock className="h-[18px] w-24" />
        </div>
        <ShimmerBlock className="h-[13px] w-4/5 mb-2" />
        <ShimmerBlock className="h-[11px] w-2/5" />
      </div>
    </div>
  );
}

export default function LoadingSpinner() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <TemplateCardSkeleton />
      <TemplateCardSkeleton />
      <TemplateCardSkeleton />
      <TemplateCardSkeleton />
    </div>
  );
}