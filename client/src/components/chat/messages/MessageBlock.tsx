import { ArrowUpRight } from "lucide-react";
import { RepoCard } from "@/components/chat/triage/RepoCard";
import { TriageResultView } from "@/components/chat/triage/TriageResultView";
import type { AssistantBlock } from "@/types/chat";
import { ToolSteps } from "../ToolSteps";

// Convierte "#123" en un link al issue o PR (GitHub redirige solo si es un PR)
function linkify(text: string, repoName?: string) {
  if (!repoName) return text;
  return text.split(/(#\d+)/g).map((part, i) =>
    /^#\d+$/.test(part) ? (
      <a
        key={i}
        href={`https://github.com/${repoName}/issues/${part.slice(1)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-link hover:underline"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

// Dibuja un bloque del mensaje del bot según su tipo
export function MessageBlock({ block, repoName }: { block: AssistantBlock; repoName?: string }) {
  switch (block.kind) {
    case "text":
      return <p className="whitespace-pre-wrap">{linkify(block.text, repoName)}</p>;
    case "sources":
      return (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>Fuentes:</span>
          {block.items.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-link hover:underline"
            >
              {source.label} en GitHub
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ))}
        </p>
      );
    case "steps":
      return <ToolSteps steps={block.steps} />;
    case "repo":
      return <RepoCard repo={block.repo} />;
    case "triage":
      return <TriageResultView result={block.result} />;
  }
}
