"use client";

interface Props {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorBanner({ message, onRetry, onDismiss }: Props) {
  return (
    <div className="flex items-start gap-3 bg-error/10 border border-error/30 rounded-xl px-5 py-4 animate-slide-up">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        className="text-error shrink-0 mt-0.5"
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
        <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="flex-1">
        <p className="text-sm text-textPrimary font-medium mb-0.5">Something went wrong</p>
        <p className="text-sm text-textSecondary">{message}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-error/20 text-error hover:bg-error/30 transition-colors"
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-xs px-2 py-1.5 rounded-lg text-textSecondary hover:text-textPrimary transition-colors"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
