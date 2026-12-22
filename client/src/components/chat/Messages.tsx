import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import type {
  AssistantBlock,
  AssistantMessage as AssistantMessageType,
  Feedback,
} from "@/types/chat";
import { FeedbackBar } from "./FeedbackBar";
import { RepoCard } from "@/components/triage/RepoCard";
import { ToolSteps } from "./ToolSteps";
import { TriageResultView } from "@/components/triage/TriageResultView";

export function UserMessage({ text }: { text: string }) {
  return (
    <div className="max-w-[85%] self-end whitespace-pre-wrap rounded-2xl rounded-br-sm bg-bubble px-3.5 py-2.5">
      {text}
    </div>
  );
}

// Contenedor de cualquier mensaje del bot (también lo usan los estados de carga y error)
export function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <LogoMark />
      <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}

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

function Block({
  block,
  repoName,
}: {
  block: AssistantBlock;
  repoName?: string;
}) {
  switch (block.kind) {
    case "text":
      return (
        <p className="whitespace-pre-wrap">{linkify(block.text, repoName)}</p>
      );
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

interface AssistantMessageProps {
  message: AssistantMessageType;
  /** owner/repo: para que los #123 sean links a GitHub */
  repoName?: string;
  /** Sin esta función no se muestran los botones de voto (ej: la ficha del repo, que no se guarda) */
  onFeedback?: (value: Feedback) => void;
}

export function AssistantMessage({
  message,
  repoName,
  onFeedback,
}: AssistantMessageProps) {
  // La fuente y el JSON salen del último bloque con datos externos
  const dataBlock = message.blocks.findLast(
    (b) => b.kind === "repo" || b.kind === "triage",
  );
  const source =
    dataBlock && "source" in dataBlock ? dataBlock.source : undefined;
  const json = dataBlock?.kind === "triage" ? dataBlock.result : undefined;

  return (
    <AssistantRow>
      {message.blocks.map((block, i) => (
        <Block key={i} block={block} repoName={repoName} />
      ))}
      <FeedbackBar
        source={source}
        feedback={message.feedback}
        onFeedback={onFeedback}
        json={json}
      />
    </AssistantRow>
  );
}
