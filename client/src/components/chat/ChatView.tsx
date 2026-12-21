"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, PanelRight } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { chatSuggestions, initialMessages, mockDebug } from "@/data/mock";
import type { ChatError, ChatMessage, ChatStatus, Feedback } from "@/types/chat";
import { ChatComposer } from "./ChatComposer";
import { DebugPanel } from "@/components/debug/DebugPanel";
import { DebugSheet } from "@/components/debug/DebugSheet";
import { AssistantMessage, UserMessage } from "./Messages";
import { ErrorMessage, LoadingMessage } from "./ChatStates";

const DESKTOP_QUERY = "(min-width: 1280px)";
const newId = () => crypto.randomUUID();

export function ChatView({ repoName }: { repoName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => initialMessages(repoName));
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<ChatError | null>(null);
  const [showDebug, setShowDebug] = useState(true); // panel lateral (desktop)
  const [showDebugSheet, setShowDebugSheet] = useState(false); // hoja inferior (móvil)
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, status]);

  // TODO: reemplazar por POST /api/chat cuando se conecte el servidor
  // Simulación para poder ver el estado de error: escribí "error" en el chat
  function respond(simulateError: boolean) {
    setError(null);
    setStatus("loading");
    setTimeout(() => {
      if (simulateError) {
        setError({
          title: "GitHub está limitando las consultas",
          message: "Se alcanzó el límite de requests. Podés reintentar en unos 40 segundos.",
          requestId: "9b21…04aa",
        });
        setStatus("error");
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: "assistant",
          feedback: null,
          blocks: [{ kind: "text", text: "Todavía no estoy conectado al servidor. Esta es una respuesta de ejemplo." }],
        },
      ]);
      setStatus("idle");
    }, 1200);
  }

  function sendMessage(text: string) {
    setMessages((prev) => [...prev, { id: newId(), role: "user", text }]);
    respond(text.toLowerCase().includes("error"));
  }

  const retry = () => respond(false);

  function setFeedback(id: string, feedback: Feedback) {
    setMessages((prev) => prev.map((m) => (m.id === id && m.role === "assistant" ? { ...m, feedback } : m)));
  }

  function toggleDebug() {
    if (window.matchMedia(DESKTOP_QUERY).matches) setShowDebug((v) => !v);
    else setShowDebugSheet(true);
  }

  return (
    <div className="flex min-h-0 flex-1">
      <section className="flex min-w-0 flex-1 flex-col">
        <TopBar
          actions={
            <>
              <ThemeToggle />
              <Button size="icon" onClick={toggleDebug} aria-label="Ver panel de debug" className="md:hidden" variant="ghost">
                <PanelRight className="size-4" />
              </Button>
              <Button size="sm" onClick={toggleDebug} aria-pressed={showDebug} className="hidden md:inline-flex">
                <PanelRight className="size-4" />
                Panel de debug
              </Button>
            </>
          }
        >
          <h1 className="truncate font-mono text-[15px] font-medium">{repoName}</h1>
          <Badge className="hidden rounded-full border border-line font-normal text-muted sm:inline-flex">Público</Badge>
          <a
            href={`https://github.com/${repoName}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 text-[13px] text-link hover:underline sm:inline-flex"
          >
            Ver en GitHub
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </TopBar>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-7 px-4 py-6 md:px-7 md:py-8">
            {messages.map((m) =>
              m.role === "user" ? (
                <UserMessage key={m.id} text={m.text} />
              ) : (
                <AssistantMessage key={m.id} message={m} onFeedback={(f) => setFeedback(m.id, f)} />
              ),
            )}
            {status === "loading" && <LoadingMessage />}
            {status === "error" && error && <ErrorMessage error={error} onRetry={retry} />}
            <div ref={endRef} />
          </div>
        </div>

        <ChatComposer
          onSend={sendMessage}
          disabled={status === "loading"}
          placeholder={`Preguntá algo sobre ${repoName}…`}
          suggestions={chatSuggestions}
        />
      </section>

      {showDebug && (
        <aside aria-label="Panel de debug" className="hidden w-80 shrink-0 overflow-y-auto border-l border-line bg-surface xl:block">
          <DebugPanel info={mockDebug} />
        </aside>
      )}
      {showDebugSheet && <DebugSheet info={mockDebug} onClose={() => setShowDebugSheet(false)} />}
    </div>
  );
}
