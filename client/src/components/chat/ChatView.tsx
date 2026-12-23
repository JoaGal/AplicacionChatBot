"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, PanelRight } from "lucide-react";
import { DebugPanel } from "@/components/debug/DebugPanel";
import { DebugSheet } from "@/components/debug/DebugSheet";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CHAT_SUGGESTIONS } from "@/data/constants";
import { useChat } from "@/hooks/useChat";
import { useRepo } from "@/hooks/useRepo";
import type { AssistantMessage as AssistantMessageType } from "@/types/chat";
import { ChatComposer } from "./ChatComposer";
import { ErrorMessage, LoadingMessage } from "./ChatStates";
import { AssistantMessage } from "./messages/AssistantMessage";
import { UserMessage } from "./messages/MessageRow";

const DESKTOP_QUERY = "(min-width: 1280px)";

interface ChatViewProps {
  owner: string;
  repo: string;
}

export function ChatView({ owner, repo }: ChatViewProps) {
  const repoName = `${owner}/${repo}`;
  const { repoData, repoError, repoLoading, getRepo } = useRepo();

  useEffect(() => {
    getRepo(owner, repo);
  }, [owner, repo]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    messages,
    sending,
    chatError,
    debug,
    getMessages,
    sendMessage,
    retryMessage,
    sendFeedback,
  } = useChat();

  // Cuando el repo existe, se trae el historial guardado
  useEffect(() => {
    if (repoData) getMessages(owner, repo);
  }, [repoData]); // eslint-disable-line react-hooks/exhaustive-deps

  const [showDebug, setShowDebug] = useState(true); // panel lateral (desktop)
  const [showDebugSheet, setShowDebugSheet] = useState(false); // hoja inferior (móvil)
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, repoLoading, sending, chatError]);

  // Primer mensaje del asistente: la ficha real del repositorio
  const intro: AssistantMessageType | null = repoData
    ? {
        id: "intro",
        role: "assistant",
        feedback: null,
        blocks: [
          {
            kind: "text",
            text: "Este es el estado actual del repositorio. Preguntame lo que quieras sobre sus issues y pull requests.",
          },
          {
            kind: "repo",
            repo: repoData,
            source: `Fuente: GitHub REST API · GET /repos/${repoName}`,
          },
        ],
      }
    : null;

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
              <Button
                size="icon"
                onClick={toggleDebug}
                aria-label="Ver panel de debug"
                className="md:hidden"
                variant="ghost"
              >
                <PanelRight className="size-4" />
              </Button>
              <Button
                size="sm"
                onClick={toggleDebug}
                aria-pressed={showDebug}
                className="hidden md:inline-flex"
              >
                <PanelRight className="size-4" />
                Panel de debug
              </Button>
            </>
          }
        >
          <h1 className="truncate font-mono text-[15px] font-medium">
            {repoName}
          </h1>
          {repoData && (
            <Badge className="hidden rounded-full border border-line font-normal text-muted sm:inline-flex">
              Público
            </Badge>
          )}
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

        <div className="relative flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-7 px-4 py-6 md:px-7 md:py-8">
            <UserMessage text={`Analizá ${repoName}`} />

            {repoLoading && (
              <LoadingMessage label="Consultando el repositorio en GitHub…" />
            )}
            {repoError && (
              <ErrorMessage
                error={{
                  title: "No se pudo cargar el repositorio",
                  message: repoError.message,
                  requestId: repoError.requestId,
                }}
                onRetry={() => getRepo(owner, repo)}
              />
            )}
            {intro && <AssistantMessage message={intro} />}

            {messages.map((m) =>
              m.role === "user" ? (
                <UserMessage key={m.id} text={m.text} />
              ) : (
                <AssistantMessage
                  key={m.id}
                  message={m}
                  repoName={repoName}
                  onFeedback={(f) => sendFeedback(m.id, f)}
                />
              ),
            )}
            {sending && <LoadingMessage />}
            {chatError && (
              <ErrorMessage
                error={{
                  title: "No se pudo enviar el mensaje",
                  message: chatError.error.message,
                  requestId: chatError.error.requestId,
                }}
                onRetry={() => retryMessage(owner, repo)}
              />
            )}
            <div ref={endRef} />
          </div>
        </div>

        <ChatComposer
          onSend={(text) => sendMessage(owner, repo, text)}
          disabled={!repoData || sending}
          placeholder={`Preguntá algo sobre ${repoName}…`}
          suggestions={CHAT_SUGGESTIONS}
        />
      </section>

      {showDebug && (
        <aside
          aria-label="Panel de debug"
          className="hidden w-80 shrink-0 overflow-y-auto border-l border-line bg-surface xl:block"
        >
          <DebugPanel info={debug} />
        </aside>
      )}
      {showDebugSheet && (
        <DebugSheet info={debug} onClose={() => setShowDebugSheet(false)} />
      )}
    </div>
  );
}
