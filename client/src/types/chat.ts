import type { RepoSummary } from "./repo";
import type { TriageResult } from "./triage";

export type StepStatus = "done" | "running" | "pending";

export interface ToolStep {
  id: string;
  label: string;
  detail?: string;
  status: StepStatus;
}

export type AssistantBlock =
  | { kind: "text"; text: string }
  | { kind: "steps"; steps: ToolStep[] }
  | { kind: "repo"; repo: RepoSummary; source: string }
  | { kind: "triage"; result: TriageResult; source: string }
  // Fuentes que usó la IA (issues, PRs...), para citarlas debajo de la respuesta
  | { kind: "sources"; items: { label: string; url: string }[] };

export type Feedback = "up" | "down" | null;

export interface UserMessage {
  id: string;
  role: "user";
  text: string;
}

export interface AssistantMessage {
  id: string;
  role: "assistant";
  blocks: AssistantBlock[];
  feedback: Feedback;
}

export type ChatMessage = UserMessage | AssistantMessage;

// Mensaje tal como lo devuelve nuestro server (ver server/src/services/database/saveMessage.js)
export interface ServerMessage {
  id: string;
  role: "user" | "assistant";
  content: AssistantBlock[];
  createdAt: string;
  feedback?: Feedback;
}

export type ChatStatus = "idle" | "loading" | "error";

export interface ChatError {
  title: string;
  message: string;
  requestId?: string;
}

// Una herramienta que eligió la IA (ver server/src/services/llm/tools.js)
export interface ToolCallLog {
  name: string;
  args: Record<string, unknown>;
  status: "ok" | "error";
  summary: string;
  durationMs: number;
}

// Datos del panel de debug que manda el server con cada respuesta
export interface DebugInfo {
  requestId: string;
  model: string;
  tokens: { input: number; output: number };
  rounds: number;
  toolCalls: ToolCallLog[];
  steps: { name: string; durationMs: number }[];
  latencyMs: number;
}
