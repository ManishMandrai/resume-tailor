"use client";

import { TemplateOption } from "@/src/types/resume";

interface Props {
  template: TemplateOption;
  selected: boolean;
  suggested: boolean;
  onSelect: () => void;
}

function TemplatePreviewGraphic({ id, accent }: { id: string; accent: string }) {
  if (id === "minimal") {
    return (
      <svg viewBox="0 0 200 260" className="w-full h-full">
        <rect width="200" height="260" fill="#ffffff" />
        <rect x="20" y="24" width="90" height="10" fill="#1a1a1a" />
        <rect x="20" y="40" width="140" height="4" fill="#999999" />
        <rect x="20" y="58" width="160" height="2" fill="#e5e5e5" />
        <rect x="20" y="72" width="40" height="6" fill={accent} />
        <rect x="20" y="84" width="160" height="3" fill="#cccccc" />
        <rect x="20" y="92" width="150" height="3" fill="#cccccc" />
        <rect x="20" y="110" width="40" height="6" fill={accent} />
        <rect x="20" y="122" width="100" height="4" fill="#444444" />
        <rect x="20" y="130" width="160" height="3" fill="#cccccc" />
        <rect x="20" y="138" width="140" height="3" fill="#cccccc" />
        <rect x="20" y="146" width="150" height="3" fill="#cccccc" />
        <rect x="20" y="164" width="40" height="6" fill={accent} />
        <rect x="20" y="178" width="35" height="14" rx="3" fill="#f4f4f5" />
        <rect x="60" y="178" width="40" height="14" rx="3" fill="#f4f4f5" />
        <rect x="105" y="178" width="30" height="14" rx="3" fill="#f4f4f5" />
      </svg>
    );
  }
  if (id === "modern") {
    return (
      <svg viewBox="0 0 200 260" className="w-full h-full">
        <rect width="200" height="260" fill="#ffffff" />
        <rect x="0" y="0" width="65" height="260" fill="#1e1b4b" />
        <rect x="14" y="24" width="40" height="8" fill="#ffffff" />
        <rect x="14" y="38" width="35" height="4" fill={accent} />
        <rect x="14" y="60" width="30" height="4" fill="#a5b4fc" />
        <rect x="14" y="68" width="38" height="3" fill="#6366a0" />
        <rect x="14" y="76" width="34" height="3" fill="#6366a0" />
        <rect x="14" y="100" width="30" height="4" fill="#a5b4fc" />
        <rect x="14" y="110" width="38" height="4" rx="2" fill="#3730a3" />
        <rect x="14" y="120" width="38" height="4" rx="2" fill="#3730a3" />
        <rect x="14" y="130" width="38" height="4" rx="2" fill="#3730a3" />
        <rect x="80" y="22" width="100" height="3" fill={accent} />
        <rect x="80" y="36" width="90" height="3" fill="#cccccc" />
        <rect x="80" y="44" width="80" height="3" fill="#cccccc" />
        <rect x="80" y="64" width="60" height="4" fill="#444444" />
        <rect x="80" y="74" width="100" height="3" fill="#cccccc" />
        <rect x="80" y="82" width="90" height="3" fill="#cccccc" />
        <rect x="80" y="104" width="60" height="4" fill="#444444" />
        <rect x="80" y="114" width="100" height="3" fill="#cccccc" />
        <rect x="80" y="122" width="85" height="3" fill="#cccccc" />
      </svg>
    );
  }
  if (id === "corporate") {
    return (
      <svg viewBox="0 0 200 260" className="w-full h-full">
        <rect width="200" height="260" fill="#ffffff" />
        <rect x="55" y="24" width="90" height="10" fill="#1a1a1a" />
        <rect x="40" y="42" width="120" height="3" fill="#666666" />
        <rect x="20" y="54" width="160" height="2" fill="#1a1a1a" />
        <rect x="65" y="70" width="70" height="5" fill={accent} />
        <rect x="20" y="82" width="160" height="3" fill="#cccccc" />
        <rect x="20" y="90" width="160" height="3" fill="#cccccc" />
        <rect x="20" y="98" width="120" height="3" fill="#cccccc" />
        <rect x="65" y="116" width="70" height="5" fill={accent} />
        <rect x="20" y="130" width="100" height="4" fill="#444444" />
        <rect x="20" y="140" width="160" height="3" fill="#cccccc" />
        <rect x="20" y="148" width="150" height="3" fill="#cccccc" />
        <rect x="65" y="170" width="70" height="5" fill={accent} />
        <rect x="20" y="184" width="160" height="3" fill="#cccccc" />
      </svg>
    );
  }
  // bold
  return (
    <svg viewBox="0 0 200 260" className="w-full h-full">
      <rect width="200" height="260" fill="#ffffff" />
      <rect x="0" y="0" width="200" height="70" fill={accent} />
      <rect x="20" y="20" width="100" height="11" fill="#ffffff" />
      <rect x="20" y="38" width="70" height="4" fill="#e0e7ff" />
      <rect x="20" y="50" width="50" height="3" fill="#eef2ff" />
      <rect x="78" y="50" width="50" height="3" fill="#eef2ff" />
      <rect x="20" y="90" width="35" height="5" fill={accent} />
      <rect x="20" y="102" width="160" height="3" fill="#cccccc" />
      <rect x="20" y="110" width="140" height="3" fill="#cccccc" />
      <rect x="20" y="130" width="35" height="5" fill={accent} />
      <rect x="24" y="144" width="150" height="20" fill="#fafafa" />
      <rect x="24" y="170" width="150" height="20" fill="#fafafa" />
      <rect x="20" y="200" width="35" height="5" fill={accent} />
      <rect x="20" y="212" width="40" height="12" rx="6" fill={accent} />
      <rect x="65" y="212" width="40" height="12" rx="6" fill={accent} />
    </svg>
  );
}

export default function TemplateCard({ template, selected, suggested, onSelect }: Props) {
  return (
    <button
      onClick={onSelect}
      className={`relative group text-left rounded-2xl border-2 transition-all duration-300 overflow-hidden flex flex-col
        ${
          selected
            ? "border-accent bg-accent/5 shadow-lg shadow-accent/10"
            : "border-border bg-surface hover:border-accent/40"
        }`}
    >
      {suggested && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-accent text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.8 5.7 21l2.3-7.2-6-4.6h7.6L12 2z" />
          </svg>
          Suggested
        </div>
      )}

      <div className="aspect-[3/4] bg-[#f5f5f5] p-3">
        <div className="w-full h-full rounded shadow-sm overflow-hidden">
          <TemplatePreviewGraphic id={template.id} accent={template.accent} />
        </div>
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-textPrimary">{template.name}</h3>
          {selected && (
            <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center shrink-0">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
        <p className="text-xs text-textSecondary mb-1.5">{template.description}</p>
        <p className="text-[11px] text-accentLight font-medium">{template.bestFor}</p>
      </div>
    </button>
  );
}
