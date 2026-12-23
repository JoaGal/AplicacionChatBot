import { Badge } from "@/components/ui/Badge";
import { cn } from "@/utils/cn";
import type { IssueType, Priority } from "@/types/triage";

export const ISSUE_TYPES: Record<IssueType, { label: string; className: string }> = {
  bug: { label: "Bug", className: "bg-bug-bg text-bug" },
  feature: { label: "Feature", className: "bg-feature-bg text-feature" },
  docs: { label: "Docs", className: "bg-docs-bg text-docs" },
  question: { label: "Pregunta", className: "bg-question-bg text-question" },
};

const PRIORITIES: Record<Priority, { label: string; bars: number }> = {
  high: { label: "Alta", bars: 3 },
  medium: { label: "Media", bars: 2 },
  low: { label: "Baja", bars: 1 },
};

export function IssueTypeBadge({ type, count }: { type: IssueType; count?: number }) {
  const { label, className } = ISSUE_TYPES[type];
  return <Badge className={className}>{count !== undefined ? `${count} ${label}` : label}</Badge>;
}

// La prioridad se distingue por la cantidad de barras, no solo por el color
export function PriorityIndicator({ priority }: { priority: Priority }) {
  const { label, bars } = PRIORITIES[priority];
  return (
    <span className={cn("inline-flex items-center gap-1.5", priority === "high" ? "font-semibold" : "text-ink-2")}>
      <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={1 + i * 4.5} y={8 - i * 3.5} width="3" height={5 + i * 3.5} rx="1" className={i < bars ? "fill-ink" : "fill-bar-off"} />
        ))}
      </svg>
      {label}
    </span>
  );
}
