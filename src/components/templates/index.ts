import { TemplateOption, TemplateId } from "@/src/types/resume";
import MinimalTemplate from "./MinimalTemplate";
import ModernTemplate from "./ModernTemplate";
import CorporateTemplate from "./CorporateTemplate";
import BoldTemplate from "./BoldTemplate";

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Single column, clean typography, zero clutter.",
    bestFor: "Best for tech & engineering roles",
    accent: "#6366f1",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Two-column layout with a dark sidebar for skills.",
    bestFor: "Best for design, product & general roles",
    accent: "#818cf8",
  },
  {
    id: "corporate",
    name: "Corporate",
    description: "Traditional serif layout, centered header.",
    bestFor: "Best for finance & management roles",
    accent: "#4338ca",
  },
  {
    id: "bold",
    name: "Bold",
    description: "Strong color header that commands attention.",
    bestFor: "Best for marketing & sales roles",
    accent: "#6366f1",
  },
];

export const TEMPLATE_COMPONENTS: Record<
  TemplateId,
  typeof MinimalTemplate
> = {
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  corporate: CorporateTemplate,
  bold: BoldTemplate,
};

export { MinimalTemplate, ModernTemplate, CorporateTemplate, BoldTemplate };
