"use client";

interface Props {
  message?: string;
  subMessage?: string;
}

export default function LoadingSpinner({ message, subMessage }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-border" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent animate-spin" />
        <div className="absolute inset-3 rounded-full bg-accent/10 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-accent">
            <path
              d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
      <div className="text-center space-y-1.5">
        <p className="text-textPrimary font-medium">{message || "Working on it..."}</p>
        {subMessage && <p className="text-textSecondary text-sm">{subMessage}</p>}
      </div>
    </div>
  );
}
