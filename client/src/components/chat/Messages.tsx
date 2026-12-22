import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/Logo";
import type { AssistantBlock, AssistantMessage as AssistantMessageType, Feedback } from "@/types/chat";
import { FeedbackBar } from "./FeedbackBar";
import { RepoCard } from "@/components/triage/RepoCard";
import { ToolSteps } from "./ToolSteps";
import { TriageResultView } from "@/components/triage/TriageResultView";

export function UserMessage({ text }: { text: string }) {
  return <div className="max-w-[85%] self-end whitespace-pre-wrap rounded-2xl rounded-br-sm bg-bubble px-3.5 py-2.5">{text}</div>;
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

function Block({ block }: { block: AssistantBlock }) {
  switch (block.kind) {
    case "text":
      return <p className="whitespace-pre-wrap">{block.text}</p>;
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
  /** Sin esta función no se muestran los botones de voto (ej: la ficha del repo, que no se guarda) */
  onFeedback?: (value: Feedback) => void;
}

export function AssistantMessage({ message, onFeedback }: AssistantMessageProps) {
  // La fuente y el JSON salen del último bloque con datos externos
  const dataBlock = message.blocks.findLast((b) => b.kind === "repo" || b.kind === "triage");
  const source = dataBlock && "source" in dataBlock ? dataBlock.source : undefined;
  const json = dataBlock?.kind === "triage" ? dataBlock.result : undefined;

  return (
    <AssistantRow>
      {message.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
      <FeedbackBar source={source} feedback={message.feedback} onFeedback={onFeedback} json={json} />
    </AssistantRow>
  );
}
