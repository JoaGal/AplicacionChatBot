import { Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/utils/cn";

// Vista previa de un análisis (datos de ejemplo) para mostrar qué hace la app antes de usarla

const URGENT = "bg-question-bg text-question";
const NEUTRAL = "border border-line text-ink-2";
const PR = "bg-active text-link";

const issues = [
  { n: 1, title: "El cleanup de useEffect no se ejecuta al desmontar", tags: [["Bug", "bg-bug-bg text-bug"], ["Prioridad alta", URGENT], ["Hooks", NEUTRAL]] },
  { n: 2, title: "Error de hidratación con fechas en SSR", tags: [["Bug", "bg-bug-bg text-bug"], ["Prioridad media", NEUTRAL], ["Server rendering", NEUTRAL]] },
  { n: 3, title: "Permitir pasar ref como prop", tags: [["Feature", "bg-feature-bg text-feature"], ["Prioridad baja", NEUTRAL], ["API", NEUTRAL]] },
];

const pullRequests = [
  { n: 4, title: "Corrige la fuga de memoria en Suspense", tags: [["PR", PR], ["Esperando revisión hace 6 días", URGENT]] },
];

const stats = [
  ["3", "issues"],
  ["1", "pull request"],
  ["2", "bugs"],
  ["1", "urgente"],
];

function Row({ n, title, tags }: { n: number; title: string; tags: string[][] }) {
  return (
    <li className="flex flex-col gap-1 border-b border-line-2 px-4 py-2 last:border-0">
      <p className="flex gap-2 text-xs">
        <span className="font-mono text-muted">#{n}</span>
        <span className="font-medium">{title}</span>
      </p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map(([label, className]) => (
          <Badge key={label} className={cn("px-1.5 py-0 text-[10px] font-semibold", className)}>
            {label}
          </Badge>
        ))}
      </div>
    </li>
  );
}

export function TriagePreview() {
  return (
    <figure className="mx-auto flex w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,.04),0_12px_32px_rgba(20,20,40,.08)]">
      <div className="flex items-center justify-between gap-3 border-b border-line-2 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <LogoMark className="size-5" />
          <span className="font-mono text-[13px] font-medium">facebook/react</span>
        </div>
        <span className="rounded-full border border-line px-2 text-[11px] text-muted">Ejemplo</span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-line-2 bg-subtle px-4 py-2 text-[11px] text-muted">
        {stats.map(([value, label]) => (
          <span key={label}>
            <strong className="text-sm text-ink">{value}</strong> {label}
          </span>
        ))}
      </div>

      <ul>
        {issues.map((issue) => (
          <Row key={issue.n} {...issue} />
        ))}
      </ul>
      <p className="border-t border-line-2 px-4 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Pull requests</p>
      <ul>
        {pullRequests.map((pr) => (
          <Row key={pr.n} {...pr} />
        ))}
      </ul>

      <figcaption className="mx-4 mb-4 flex gap-2 rounded-lg bg-active px-3 py-2.5 text-xs">
        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-link" aria-hidden="true" />
        <span>
          <strong>Empezá por #1:</strong> rompe la limpieza de efectos y afecta a cualquiera que use hooks. Después revisá el PR #4, que lleva días
          esperando.
        </span>
      </figcaption>
    </figure>
  );
}
