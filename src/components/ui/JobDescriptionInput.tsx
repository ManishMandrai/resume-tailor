"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function JobDescriptionInput({ value, onChange, placeholder }: Props) {
  const charCount = value.length;
  const minChars = 50;

  return (
    <div className="w-full">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          placeholder ||
          "Paste the full job description here — including required skills, responsibilities, and qualifications..."
        }
        rows={10}
        className="w-full resize-none rounded-2xl bg-surface border border-border focus:border-accent focus:ring-1 focus:ring-accent/30 outline-none px-5 py-4 text-textPrimary placeholder:text-textMuted text-sm leading-relaxed transition-colors"
      />
      <div className="flex items-center justify-between mt-2 px-1">
        <span
          className={`text-xs ${
            charCount > 0 && charCount < minChars ? "text-warning" : "text-textMuted"
          }`}
        >
          {charCount === 0
            ? "Tip: include the full posting for the best results"
            : charCount < minChars
            ? `Add a bit more detail (${minChars - charCount} more characters recommended)`
            : `${charCount.toLocaleString()} characters`}
        </span>
      </div>
    </div>
  );
}
