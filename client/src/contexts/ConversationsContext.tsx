"use client";

import { createContext, useState, type ReactNode } from "react";
import type { Conversation } from "@/types/repo";

interface ConversationsContextValue {
  conversations: Conversation[];
  setConversations: (conversations: Conversation[]) => void;
}

// Conversaciones de este navegador. Se comparten entre la barra lateral y el chat.
export const ConversationsContext = createContext<ConversationsContextValue>({
  conversations: [],
  setConversations: () => {},
});

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  return <ConversationsContext.Provider value={{ conversations, setConversations }}>{children}</ConversationsContext.Provider>;
}
