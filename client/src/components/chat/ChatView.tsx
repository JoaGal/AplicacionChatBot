"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DebugPanel } from "@/components/debug/DebugPanel";
import { DebugSheet } from "@/components/debug/DebugSheet";
import { CHAT_SUGGESTIONS } from "@/data/constants";
import { useChat } from "@/hooks/useChat";
import type { AssistantMessage as AssistantMessageType } from "@/types/chat";
import type { RepoSummary } from "@/types/repo";
import { ChatComposer } from "./ChatComposer";
import { ChatHeader } from "./ChatHeader";
import { ErrorMessage, LoadingMessage } from "./ChatStates";
import { AssistantMessage } from "./messages/AssistantMessage";
import { UserMessage } from "./messages/MessageRow";

const DESKTOP_QUERY = "(min-width: 1280px)";

// Primer mensaje del asistente: la ficha real del repositorio (se arma acá, no se guarda)
const buildIntro = (repoData: RepoSummary, repoName: string): AssistantMessageType => ({
  id: "intro",
  role: "assistant",
  feedback: null,
  blocks: [
    { kind: "text", text: "Este es el estado actual del repositorio. Preguntame lo que quieras sobre sus issues y pull requests." },
    { kind: "repo", repo: repoData, source: `Fuente: GitHub REST API · GET /repos/${repoName}` },
  ],
});

export function ChatView({ owner, repo }: { owner: string; repo: string }) {
  const repoName = `${owner}/${repo}`;
  const { repoData, loadError, chatLoading, messages, sending, chatError, debug, getChat, sendMessage, retryMessage, sendFeedback } = useChat();
  const [showDebug, setShowDebug] = useState(true); // panel lateral (desktop)
  const [showDebugSheet, setShowDebugSheet] = useState(false); // hoja inferior (móvil)
  const endRef = useRef<HTMLDivElement>(null);

  // Ficha del repo + historial guardado, en un solo pedido
  useEffect(() => {
    getChat(owner, repo);
  }, [owner, repo]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si el repo cambió de nombre (facebook/react → react/react), la URL pasa al nombre real
  const router = useRouter();
  useEffect(() => {
    if (repoData && repoData.fullName.toLowerCase() !== repoName.toLowerCase()) router.replace(`/repos/${repoData.fullName}`);
  }, [repoData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Baja al último mensaje
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, chatLoading, sending, chatError]);

  function toggleDebug() {
    if (window.matchMedia(DESKTOP_QUERY).matches) setShowDebug((v) => !v);
    else setShowDebugSheet(true);
  }

  return (
    <div className="flex min-h-0 flex-1">
      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader repoName={repoName} isPublic={!!repoData && !repoData.isPrivate} showDebug={showDebug} onToggleDebug={toggleDebug} />

        <main id="contenido" className="relative flex-1 overflow-y-auto">
          {/* role="log": los lectores de pantalla anuncian los mensajes nuevos */}
          <div role="log" aria-live="polite" aria-label="Conversación" className="mx-auto flex max-w-3xl flex-col gap-7 px-4 py-6 md:px-7 md:py-8">
            <UserMessage text={`Analizá ${repoName}`} />

            {chatLoading && <LoadingMessage label="Consultando el repositorio en GitHub…" />}
            {loadError && (
              <ErrorMessage
                error={{ title: "No se pudo cargar el repositorio", message: loadError.message, requestId: loadError.requestId }}
                onRetry={() => getChat(owner, repo)}
              />
            )}
            {repoData && <AssistantMessage message={buildIntro(repoData, repoName)} />}

            {messages.map((m) =>
              m.role === "user" ? (
                <UserMessage key={m.id} text={m.text} />
              ) : (
                <AssistantMessage key={m.id} message={m} repoName={repoName} onFeedback={(f) => sendFeedback(m.id, f)} />
              ),
            )}
            {sending && <LoadingMessage />}
            {chatError && (
              <ErrorMessage
                error={{ title: "No se pudo enviar el mensaje", message: chatError.error.message, requestId: chatError.error.requestId }}
                onRetry={() => retryMessage(owner, repo)}
              />
            )}
            <div ref={endRef} />
          </div>
        </main>

        <ChatComposer
          onSend={(text) => sendMessage(owner, repo, text)}
          disabled={!repoData || sending}
          placeholder={`Preguntá algo sobre ${repoName}…`}
          suggestions={CHAT_SUGGESTIONS}
        />
      </section>

      {showDebug && (
        <aside aria-label="Panel de debug" className="hidden w-80 shrink-0 overflow-y-auto border-l border-line bg-surface xl:block">
          <DebugPanel info={debug} />
        </aside>
      )}
      {showDebugSheet && <DebugSheet info={debug} onClose={() => setShowDebugSheet(false)} />}
    </div>
  );
}
