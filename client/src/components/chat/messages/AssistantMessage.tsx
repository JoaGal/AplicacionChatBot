import type { AssistantMessage as AssistantMessageType, Feedback } from "@/types/chat";
import { FeedbackBar } from "../FeedbackBar";
import { MessageBlock } from "./MessageBlock";
import { AssistantRow } from "./MessageRow";

interface AssistantMessageProps {
  message: AssistantMessageType;
  /** owner/repo: para que los #123 sean links a GitHub */
  repoName?: string;
  /** Sin esta función no se muestran los botones de voto (ej: la ficha del repo, que no se guarda) */
  onFeedback?: (value: Feedback) => void;
}

export function AssistantMessage({ message, repoName, onFeedback }: AssistantMessageProps) {
  // La fuente sale del último bloque con datos externos (ficha o clasificación);
  // el JSON para copiar, solo de la clasificación
  const dataBlock = message.blocks.findLast((b) => b.kind === "repo" || b.kind === "triage");
  const source = dataBlock && "source" in dataBlock ? dataBlock.source : undefined;
  const json = dataBlock?.kind === "triage" ? dataBlock.result : undefined;

  return (
    <AssistantRow>
      {message.blocks.map((block, i) => (
        <MessageBlock key={i} block={block} repoName={repoName} />
      ))}
      <FeedbackBar source={source} feedback={message.feedback} onFeedback={onFeedback} json={json} />
    </AssistantRow>
  );
}
