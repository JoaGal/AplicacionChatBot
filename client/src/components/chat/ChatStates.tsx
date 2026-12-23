import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ChatError } from "@/types/chat";
import { AssistantRow } from "./messages/MessageRow";
import { ToolSteps } from "./ToolSteps";

function SkeletonLines() {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      {["w-11/12", "w-4/5", "w-3/5"].map((w) => (
        <div key={w} className={`h-3 animate-pulse rounded-md bg-line-2 motion-reduce:animate-none ${w}`} />
      ))}
    </div>
  );
}

export function LoadingMessage({ label = "Pensando la respuesta…" }: { label?: string }) {
  return (
    <AssistantRow>
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">El asistente está respondiendo</span>
        <ToolSteps steps={[{ id: "thinking", label, status: "running" }]} />
        <SkeletonLines />
      </div>
    </AssistantRow>
  );
}

export function ErrorMessage({ error, onRetry }: { error: ChatError; onRetry: () => void }) {
  return (
    <AssistantRow>
      <div role="alert" className="flex gap-2.5 rounded-lg border border-error-line bg-error-bg px-3.5 py-3">
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-error" aria-hidden="true" />
        <div>
          <p className="font-semibold text-error">{error.title}</p>
          <p className="text-[13px] text-ink-2">{error.message}</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Button size="sm" onClick={onRetry}>
          Reintentar
        </Button>
        {error.requestId && <span className="font-mono text-[11px] text-muted">req {error.requestId}</span>}
      </div>
    </AssistantRow>
  );
}

// Se muestra mientras carga la página del chat
export function ChatSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 md:px-7">
      <div className="h-10 w-1/2 animate-pulse self-end rounded-2xl bg-bubble motion-reduce:animate-none" />
      <AssistantRow>
        <SkeletonLines />
      </AssistantRow>
    </div>
  );
}
