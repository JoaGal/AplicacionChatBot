// Datos de ejemplo mientras el cliente no está conectado al servidor.
// Se reemplazan por las respuestas de la API.
import type { ChatMessage, DebugInfo } from "@/types/chat";
import type { ApiQuota, RecentRepo, RepoSummary } from "@/types/repo";
import type { TriageResult } from "@/types/triage";

export const EXAMPLE_REPO = "facebook/react";

export const recentRepos: RecentRepo[] = [{ fullName: EXAMPLE_REPO, classifiedCount: 5, lastAnalyzed: "ahora" }];

export const apiQuota: ApiQuota = { remaining: 4812, limit: 5000 };

export const chatSuggestions = ["Ver PRs abiertos", "Solo bugs de prioridad alta", "Resumen de la semana"];

function mockRepo(fullName: string): RepoSummary {
  return {
    fullName,
    description: "The library for web and native user interfaces.",
    url: `https://github.com/${fullName}`,
    stars: 234000,
    openIssues: 812,
    openPullRequests: 214,
    lastPush: "hace 3 h",
    isPrivate: false,
  };
}

function mockTriage(fullName: string): TriageResult {
  const issueUrl = (n: number) => `https://github.com/${fullName}/issues/${n}`;
  return {
    summary:
      "Encontré 2 bugs de prioridad alta que conviene revisar primero: los dos tienen reproducción y afectan a usuarios en producción. Los otros tres son una propuesta de feature, una corrección de documentación y una pregunta de uso que se podría responder y cerrar.",
    highlightedIssue: 31907,
    issues: [
      {
        number: 31907,
        title: "useEffect cleanup not called when Suspense boundary unmounts",
        url: issueUrl(31907),
        type: "bug",
        priority: "high",
        area: "Hooks",
        reason:
          "Rompe el comportamiento esperado de un hook central, incluye una reproducción mínima y varios usuarios confirman el mismo error en la última versión estable.",
        confidence: 0.91,
        suggestedLabels: ["type: bug", "area: hooks", "has-repro"],
      },
      {
        number: 31899,
        title: "Hydration mismatch with Date objects in Server Components",
        url: issueUrl(31899),
        type: "bug",
        priority: "high",
        area: "SSR",
        reason: "Genera errores visibles en producción y afecta a cualquier app que renderice fechas en el servidor.",
        confidence: 0.86,
        suggestedLabels: ["type: bug", "area: ssr"],
      },
      {
        number: 31884,
        title: "Allow passing ref as a prop to class components",
        url: issueUrl(31884),
        type: "feature",
        priority: "medium",
        area: "API",
        reason: "Propuesta de mejora de la API, sin impacto en el comportamiento actual.",
        confidence: 0.88,
        suggestedLabels: ["type: feature"],
      },
      {
        number: 31871,
        title: "Typo in useTransition docs example",
        url: issueUrl(31871),
        type: "docs",
        priority: "low",
        area: "Documentación",
        reason: "Corrección menor en un ejemplo de la documentación.",
        confidence: 0.97,
        suggestedLabels: ["type: docs", "good first issue"],
      },
      {
        number: 31860,
        title: "How to share state between separate React roots?",
        url: issueUrl(31860),
        type: "question",
        priority: "low",
        area: "Uso",
        reason: "Es una consulta de uso; se puede responder y derivar a la documentación.",
        confidence: 0.93,
        suggestedLabels: ["type: question"],
      },
    ],
  };
}

export function initialMessages(fullName: string): ChatMessage[] {
  const source = "GitHub REST API";
  return [
    { id: "m1", role: "user", text: `Analizá ${fullName}` },
    {
      id: "m2",
      role: "assistant",
      feedback: null,
      blocks: [
        { kind: "text", text: "Este es el estado actual del repositorio. ¿Querés que analice sus issues abiertos?" },
        { kind: "repo", repo: mockRepo(fullName), source: `${source} · GET /repos/${fullName}` },
      ],
    },
    { id: "m3", role: "user", text: "Clasificá los 5 issues abiertos más recientes" },
    {
      id: "m4",
      role: "assistant",
      feedback: null,
      blocks: [
        {
          kind: "steps",
          steps: [
            { id: "s1", label: "Obtuvo 5 issues de GitHub", detail: "412 ms", status: "done" },
            { id: "s2", label: "Clasificó con IA y validó el resultado", detail: "5/5 válidos", status: "done" },
            { id: "s3", label: "Guardó el análisis", detail: "5 registros", status: "done" },
          ],
        },
        { kind: "triage", result: mockTriage(fullName), source: `${source} · GET /repos/${fullName}/issues` },
      ],
    },
  ];
}

export const mockDebug: DebugInfo = {
  requestId: "7f3a…c21e",
  intent: "classify_issues",
  toolCalls: [
    { name: "getRepoIssues", args: '{ state: "open", per_page: 5 }', status: "200", durationMs: 412 },
    { name: "classifyIssues", args: "schema TriageResult · 5/5 válidos", status: "ok", durationMs: 2100 },
    { name: "saveTriage", args: "supabase · 5 filas", status: "ok", durationMs: 96 },
  ],
  tokens: { input: 3412, output: 864 },
  latencyMs: 2800,
  chatRateLimit: { used: 8, limit: 10 },
};
