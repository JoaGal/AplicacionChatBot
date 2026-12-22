"use client";

import { useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import type { Feedback } from "@/types/chat";

interface FeedbackBarProps {
  source?: string;
  feedback: Feedback;
  /** Sin esta función no se muestran los botones de voto */
  onFeedback?: (value: Feedback) => void;
  /** Si se pasa, muestra el botón "Copiar JSON" */
  json?: unknown;
}

export function FeedbackBar({ source, feedback, onFeedback, json }: FeedbackBarProps) {
  const [copied, setCopied] = useState(false);

  async function copyJson() {
    await navigator.clipboard.writeText(JSON.stringify(json, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // Volver a tocar el mismo botón quita el voto
  const vote = (value: Exclude<Feedback, null>) => onFeedback?.(feedback === value ? null : value);
  const pressed = (value: Feedback) => cn(feedback === value && "border-accent bg-active text-ink");

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
      {source && <span className="font-mono">Fuente: {source}</span>}
      <div className="ml-auto flex items-center gap-1">
        {onFeedback && (
          <>
            <span className="mr-1 hidden sm:inline">¿Te sirvió?</span>
            <Button size="icon-sm" aria-label="Me sirvió" aria-pressed={feedback === "up"} onClick={() => vote("up")} className={pressed("up")}>
              <ThumbsUp className="size-3.5" />
            </Button>
            <Button size="icon-sm" aria-label="No me sirvió" aria-pressed={feedback === "down"} onClick={() => vote("down")} className={pressed("down")}>
              <ThumbsDown className="size-3.5" />
            </Button>
          </>
        )}
        {json !== undefined && (
          <Button size="sm" onClick={copyJson} className="h-11 text-xs md:h-8" aria-live="polite">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copiado" : "Copiar JSON"}
          </Button>
        )}
      </div>
    </div>
  );
}
