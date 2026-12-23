"use client";

import { useContext, useState } from "react";
import { ConversationsContext } from "@/contexts/ConversationsContext";
import type { ChatMessage, DebugInfo, Feedback, ServerMessage } from "@/types/chat";
import type { Conversation, RepoSummary } from "@/types/repo";
import { apiFetch, ApiError } from "@/utils/apiFetch";

/** Pedidos al server sobre el chat: mensajes y conversaciones guardadas */
export const useChat = () => {
  const { conversations, setConversations } = useContext(ConversationsContext);
  const [repoData, setRepoData] = useState<RepoSummary | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [debug, setDebug] = useState<DebugInfo | null>(null); // datos de la última respuesta
  // El mensaje que falló, para poder reintentarlo
  const [chatError, setChatError] = useState<{ error: ApiError; text: string; tempId: string } | null>(null);

  // Get Conversations (repos analizados, para la barra lateral)
  const getConversations = async () => {
    try {
      const data = await apiFetch<{ items: Conversation[] }>("/conversations");
      setConversations(data.items);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  };

  // Get Chat (ficha del repo + historial guardado, en un solo pedido)
  const getChat = async (owner: string, repo: string) => {
    setRepoData(null);
    setLoadError(null);
    try {
      const data = await apiFetch<{ repo: RepoSummary; messages: ServerMessage[] }>(`/chat/${owner}/${repo}`);
      setRepoData(data.repo);
      setMessages(data.messages.map(toChatMessage));
      getConversations(); // si es la primera vez, el repo aparece en la barra lateral
    } catch (error) {
      console.error("Error fetching chat:", error);
      setLoadError(error as ApiError); // apiFetch siempre lanza ApiError con el mensaje para mostrar
    }
  };

  // Send Message (el server responde con OpenAI y guarda los dos mensajes)
  const sendMessage = async (owner: string, repo: string, text: string) => {
    // Se muestra el mensaje enseguida, sin esperar al server
    const tempId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: tempId, role: "user", text }]);
    setChatError(null);
    setSending(true);

    try {
      const data = await apiFetch<{ userMessage: ServerMessage; assistantMessage: ServerMessage; debug: DebugInfo }>(`/chat/${owner}/${repo}`, {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      setMessages((prev) => [...prev.filter((m) => m.id !== tempId), toChatMessage(data.userMessage), toChatMessage(data.assistantMessage)]);
      setDebug(data.debug);
    } catch (error) {
      console.error("Error sending message:", error);
      setChatError({ error: error as ApiError, text, tempId });
    } finally {
      setSending(false);
    }
  };

  // Retry Message (vuelve a mandar el mensaje que falló)
  const retryMessage = (owner: string, repo: string) => {
    if (!chatError) return;
    setMessages((prev) => prev.filter((m) => m.id !== chatError.tempId));
    sendMessage(owner, repo, chatError.text);
  };

  // Send Feedback (👍 / 👎 en una respuesta; null quita el voto)
  const sendFeedback = async (id: string, feedback: Feedback) => {
    const changeVote = (value: Feedback) =>
      setMessages((prev) => prev.map((m) => (m.id === id && m.role === "assistant" ? { ...m, feedback: value } : m)));

    // Se marca enseguida; si el server falla, se vuelve al voto anterior
    const previous = messages.find((m) => m.id === id && m.role === "assistant");
    changeVote(feedback);

    try {
      await apiFetch(`/messages/${id}/feedback`, { method: "PUT", body: JSON.stringify({ value: feedback }) });
    } catch (error) {
      console.error("Error saving feedback:", error);
      changeVote(previous?.role === "assistant" ? previous.feedback : null);
    }
  };

  const chatLoading = !repoData && !loadError;

  return {
    conversations,
    repoData,
    loadError,
    chatLoading,
    messages,
    sending,
    chatError,
    debug,
    getConversations,
    getChat,
    sendMessage,
    retryMessage,
    sendFeedback,
  };
};

// El server guarda los mensajes como bloques; el chat muestra al usuario solo texto
function toChatMessage(m: ServerMessage): ChatMessage {
  if (m.role === "user") {
    return { id: m.id, role: "user", text: m.content.map((b) => (b.kind === "text" ? b.text : "")).join("\n") };
  }
  return { id: m.id, role: "assistant", blocks: m.content, feedback: m.feedback ?? null };
}
