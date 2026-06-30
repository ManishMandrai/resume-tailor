"use client";

import { useState } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  mode: "paste" | "describe";
  onModeChange: (mode: "paste" | "describe") => void;
}

const ROLE_SUGGESTIONS: { category: string; roles: string[] }[] = [
  {
    category: "Engineering",
    roles: [
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Engineer",
      "React Developer",
      "Node.js Developer",
      "DevOps Engineer",
      "Mobile Developer",
      "Android Developer",
      "iOS Developer",
    ],
  },
  {
    category: "Data",
    roles: [
      "Data Analyst",
      "Data Scientist",
      "ML Engineer",
      "Data Engineer",
      "Business Analyst",
    ],
  },
  {
    category: "Design",
    roles: ["UI/UX Designer", "Product Designer", "Graphic Designer"],
  },
  {
    category: "Product & Others",
    roles: [
      "Product Manager",
      "Project Manager",
      "QA Engineer",
      "Technical Writer",
      "Cybersecurity Analyst",
    ],
  },
];

const ALL_ROLES = ROLE_SUGGESTIONS.flatMap((c) => c.roles);

export default function JobDescriptionInput({ value, onChange, mode, onModeChange }: Props) {
  const [query, setQuery] = useState(value && mode === "describe" ? value : "");
  const charCount = value.length;
  const minChars = 50;

  const filtered = query.trim().length > 0
    ? ALL_ROLES.filter((r) => r.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : ALL_ROLES.slice(0, 6);

  const handleChipClick = (role: string) => {
    setQuery(role);
    onChange(role);
  };

  const handleDescribeInput = (val: string) => {
    setQuery(val);
    onChange(val);
  };

  return (
    <div className="w-full space-y-4">
      {/* Mode toggle */}
      <div className="flex rounded-lg bg-surface border border-border p-0.5 gap-0.5">
        <button
          onClick={() => { onModeChange("paste"); onChange(""); }}
          className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            mode === "paste"
              ? "bg-accent text-white shadow-sm"
              : "text-textMuted hover:text-textPrimary"
          }`}
        >
          Paste Job Description
        </button>
        <button
          onClick={() => { onModeChange("describe"); onChange(""); setQuery(""); }}
          className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            mode === "describe"
              ? "bg-accent text-white shadow-sm"
              : "text-textMuted hover:text-textPrimary"
          }`}
        >
          Describe the Role
        </button>
      </div>

      {/* Paste mode */}
      {mode === "paste" && (
        <div>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste the full job description here — including required skills, responsibilities, and qualifications..."
            rows={4}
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
      )}

      {/* Describe mode */}
      {mode === "describe" && (
        <div className="space-y-3">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => handleDescribeInput(e.target.value)}
              placeholder="e.g. frontend developer at a fintech startup..."
              className="w-full rounded-2xl bg-surface border border-border focus:border-accent focus:ring-1 focus:ring-accent/30 outline-none px-5 py-4 text-textPrimary placeholder:text-textMuted text-sm transition-colors"
            />
            {query.length > 0 && (
              <button
                onClick={() => { setQuery(""); onChange(""); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>

          {/* Suggestion chips */}
          <div>
            <p className="text-xs text-textMuted mb-2 px-1">
              {query.trim() ? "Matching roles:" : "Popular roles — tap to select:"}
            </p>
            <div className="flex flex-wrap gap-2">
              {filtered.map((role) => (
                <button
                  key={role}
                  onClick={() => handleChipClick(role)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    value === role
                      ? "bg-accent text-white border-accent"
                      : "bg-surface border-border text-textSecondary hover:border-accent hover:text-accent"
                  }`}
                >
                  {role}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-xs text-textMuted px-1">No matches — just continue with what you typed.</p>
              )}
            </div>
          </div>

          <p className="text-xs text-textMuted px-1">
            💡 No job description? Just describe the role and we&apos;ll tailor your resume based on industry standards.
          </p>
        </div>
      )}
    </div>
  );
}