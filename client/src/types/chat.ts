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
  | { kind: "triage"; result: TriageResult; source: string };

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

export type ChatStatus = "idle" | "loading" | "error";

export interface ChatError {
  title: string;
  message: string;
  requestId?: string;
}

export interface ToolCallLog {
  name: string;
  args: string;
  status: string;
  durationMs: number;
}

export interface DebugInfo {
  requestId: string;
  intent: string;
  toolCalls: ToolCallLog[];
  tokens: { input: number; output: number };
  latencyMs: number;
  chatRateLimit: { used: number; limit: number };
}
