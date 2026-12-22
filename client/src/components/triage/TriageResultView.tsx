import { Card } from "@/components/ui/Card";
import type { IssueType, TriageResult } from "@/types/triage";
import { ISSUE_TYPES, IssueTypeBadge } from "./IssueBadges";
import { IssueList } from "./IssueList";

function countByType(result: TriageResult) {
  const counts = new Map<IssueType, number>();
  for (const issue of result.issues) counts.set(issue.type, (counts.get(issue.type) ?? 0) + 1);
  // Respeta el orden de ISSUE_TYPES para que los chips siempre salgan igual
  return (Object.keys(ISSUE_TYPES) as IssueType[]).filter((t) => counts.has(t)).map((t) => ({ type: t, count: counts.get(t)! }));
}

export function TriageResultView({ result }: { result: TriageResult }) {
  const highlighted = result.issues.find((i) => i.number === result.highlightedIssue);

  return (
    <div className="flex flex-col gap-3.5">
      {result.summary && <p>{result.summary}</p>}

      <div className="flex flex-wrap gap-2">
        {countByType(result).map(({ type, count }) => (
          <IssueTypeBadge key={type} type={type} count={count} />
        ))}
      </div>

      <IssueList issues={result.issues} />

      {highlighted && (
        <Card className="flex flex-col gap-2 px-4 py-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[13px] font-semibold">Por qué #{highlighted.number} es prioridad alta</p>
            <p className="text-xs text-muted">
              Confianza del modelo <span className="font-mono text-ink">{highlighted.confidence.toFixed(2)}</span>
            </p>
          </div>
          <p className="text-[13px] text-ink-2">{highlighted.reason}</p>
          <div className="flex flex-wrap gap-1.5">
            {highlighted.suggestedLabels.map((label) => (
              <span key={label} className="rounded-md border border-line px-1.5 font-mono text-xs">
                {label}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
