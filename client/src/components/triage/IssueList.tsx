import { ArrowUpRight } from "lucide-react";
import type { TriagedIssue } from "@/types/triage";
import { IssueTypeBadge, PriorityIndicator } from "./IssueBadges";

function IssueLink({ issue, label }: { issue: TriagedIssue; label?: string }) {
  return (
    <a
      href={issue.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir issue #${issue.number} en GitHub`}
      className="inline-flex items-center gap-1 text-xs text-link hover:underline"
    >
      {label}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </a>
  );
}

// Tabla en pantallas grandes, tarjetas en celular
export function IssueList({ issues }: { issues: TriagedIssue[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface lg:block">
        <table className="w-full text-[13px]">
          <thead className="bg-subtle text-left text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="w-[46%] px-3.5 py-2.5 font-semibold">Issue</th>
              <th scope="col" className="px-3.5 py-2.5 font-semibold">Tipo</th>
              <th scope="col" className="px-3.5 py-2.5 font-semibold">Prioridad</th>
              <th scope="col" className="px-3.5 py-2.5 font-semibold">Área</th>
              <th scope="col" className="px-3.5 py-2.5"><span className="sr-only">Enlace</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-2">
            {issues.map((issue) => (
              <tr key={issue.number}>
                <th scope="row" className="px-3.5 py-3 text-left font-medium">
                  <span className="block">{issue.title}</span>
                  <span className="font-mono text-xs font-normal text-muted">#{issue.number}</span>
                  <span className="mt-1 block text-xs font-normal text-ink-2">{issue.reason}</span>
                </th>
                <td className="px-3.5 py-3"><IssueTypeBadge type={issue.type} /></td>
                <td className="px-3.5 py-3"><PriorityIndicator priority={issue.priority} /></td>
                <td className="px-3.5 py-3 text-ink-2">{issue.area}</td>
                <td className="px-3.5 py-3 text-right"><IssueLink issue={issue} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-2 lg:hidden">
        {issues.map((issue) => (
          <li key={issue.number} className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-3">
            <div className="flex items-center gap-2 text-xs">
              <IssueTypeBadge type={issue.type} />
              <PriorityIndicator priority={issue.priority} />
              <span className="ml-auto font-mono text-muted">#{issue.number}</span>
            </div>
            <p className="font-medium">{issue.title}</p>
            <p className="text-xs text-ink-2">{issue.reason}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">{issue.area}</span>
              <IssueLink issue={issue} label="Ver issue" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
