import { ArrowUpRight } from "lucide-react";
import type { GithubList as GithubListType } from "@/types/repo";
import { formatRelative } from "@/utils/format";

interface GithubListProps {
  list: GithubListType;
  /** URL del repo en GitHub, para el link "Ver todos" */
  repoUrl: string;
}

// Lista cruda de issues o PRs tal como vienen de GitHub (sin IA)
export function GithubList({ list, repoUrl }: GithubListProps) {
  const name = list.kind === "issues" ? "issues" : "PRs";

  if (list.items.length === 0) {
    return <p className="text-[13px] text-muted">No hay {name} abiertos.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex max-h-80 flex-col divide-y divide-line overflow-y-auto rounded-lg border border-line">
        {list.items.map((item) => (
          <li key={item.number} className="flex flex-col gap-1 px-3 py-2.5">
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[13px] font-medium hover:underline">
              <span className="font-mono text-muted">#{item.number}</span> {item.title}
            </a>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              {"labels" in item &&
                item.labels.map((label) => (
                  <span key={label} className="rounded-md border border-line px-1.5">
                    {label}
                  </span>
                ))}
              {"isDraft" in item && item.isDraft && <span className="rounded-md border border-line px-1.5">Borrador</span>}
              <span>
                {item.author ? `por ${item.author} · ` : ""}
                {formatRelative(item.createdAt)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <a
        href={`${repoUrl}/${list.kind}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-0.5 self-start text-xs text-link hover:underline"
      >
        Ver todos los {name} en GitHub
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </a>
    </div>
  );
}
