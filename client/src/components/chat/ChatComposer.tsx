"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

export const MAX_MESSAGE_LENGTH = 2000;

interface ChatComposerProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  suggestions?: string[];
}

export function ChatComposer({ onSend, disabled, placeholder = "Preguntá algo…", suggestions = [] }: ChatComposerProps) {
  const [text, setText] = useState("");
  const trimmed = text.trim();
  const canSend = !disabled && trimmed.length > 0 && trimmed.length <= MAX_MESSAGE_LENGTH;

  function send(value: string) {
    if (disabled) return;
    onSend(value);
    setText("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (canSend) send(trimmed);
  }

  // Enter envía, Shift + Enter agrega una línea
  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) handleSubmit(e);
  }

  return (
    <div className="shrink-0 border-t border-line bg-surface px-3 pb-4 pt-2.5 md:border-0 md:bg-transparent md:px-7 md:pb-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-2.5">
        {suggestions.length > 0 && (
          <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 md:mx-0 md:px-0">
            {suggestions.map((s) => (
              <Button key={s} variant="chip" size="sm" disabled={disabled} onClick={() => send(s)} className="shrink-0 whitespace-nowrap">
                {s}
              </Button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-end gap-2 rounded-2xl border border-control bg-surface p-1.5 pl-3.5 transition-colors focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/20 md:p-2.5 md:pl-4">
          <label htmlFor="message" className="sr-only">
            Mensaje
          </label>
          <div className="flex min-w-0 flex-1 flex-col gap-1 py-1.5">
            <textarea
              id="message"
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder={placeholder}
              disabled={disabled}
              className="field-sizing-content max-h-40 min-h-6 resize-none bg-transparent outline-none placeholder:text-muted disabled:opacity-60"
            />
            <span className="hidden text-xs text-muted md:block">
              Enter para enviar · Shift + Enter para nueva línea ·{" "}
              <span className={cn("font-mono", text.length >= MAX_MESSAGE_LENGTH && "text-error")}>
                {text.length} / {MAX_MESSAGE_LENGTH}
              </span>
            </span>
          </div>
          <Button type="submit" variant="primary" size="icon" disabled={!canSend} aria-label="Enviar mensaje" className="rounded-xl">
            <ArrowUp className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
