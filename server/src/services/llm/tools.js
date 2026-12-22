// Herramientas que la IA puede usar. OpenAI decide cuál llamar y con qué argumentos;
// este archivo las describe, valida esos argumentos y las ejecuta.
import { z } from "zod";
import { fetchIssue } from "../github/fetchIssue.js";
import { fetchIssues } from "../github/fetchIssues.js";
import { fetchPullRequests } from "../github/fetchPullRequests.js";
import AppError from "../../utils/AppError.js";

// Para no gastar tokens: en las listas, solo el comienzo de cada descripción
const PREVIEW_LENGTH = 300;

const listArgs = z.object({
  state: z.enum(["open", "closed", "all"]).default("open"),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});
const issueArgs = z.object({
  number: z.coerce.number().int().positive(),
});

const listParameters = {
  type: "object",
  properties: {
    state: { type: "string", enum: ["open", "closed", "all"], description: "Estado. Por defecto: open" },
    limit: { type: "integer", minimum: 1, maximum: 20, description: "Cantidad, los más recientes primero. Por defecto: 10" },
  },
  additionalProperties: false,
};

/** Definiciones en el formato que pide OpenAI */
export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "list_issues",
      description: "Lista los issues más recientes del repositorio (sin pull requests), con título, etiquetas, autor y el comienzo de la descripción.",
      parameters: listParameters,
    },
  },
  {
    type: "function",
    function: {
      name: "list_pull_requests",
      description: "Lista los pull requests más recientes del repositorio, con estado (open, closed, merged), si es borrador, autor y fechas.",
      parameters: listParameters,
    },
  },
  {
    type: "function",
    function: {
      name: "get_issue",
      description: "Trae un issue por su número, con la descripción completa. Usala cuando pregunten por un issue puntual.",
      parameters: {
        type: "object",
        properties: { number: { type: "integer", description: "Número del issue, sin #" } },
        required: ["number"],
        additionalProperties: false,
      },
    },
  },
];

// Cómo se ejecuta cada herramienta: devuelve los datos para la IA, un resumen y la fuente
const HANDLERS = {
  list_issues: {
    args: listArgs,
    run: async ({ owner, repo }, args) => {
      const issues = await fetchIssues(owner, repo, args);
      return {
        data: issues.map(({ body, bodyTruncated, ...issue }) => ({ ...issue, body: preview(body, bodyTruncated) })),
        summary: `${issues.length} issues`,
        source: { label: "Issues", url: `https://github.com/${owner}/${repo}/issues` },
      };
    },
  },
  list_pull_requests: {
    args: listArgs,
    run: async ({ owner, repo }, args) => {
      const pulls = await fetchPullRequests(owner, repo, args);
      return {
        data: pulls,
        summary: `${pulls.length} pull requests`,
        source: { label: "Pull requests", url: `https://github.com/${owner}/${repo}/pulls` },
      };
    },
  },
  get_issue: {
    args: issueArgs,
    run: async ({ owner, repo }, { number }) => {
      const issue = await fetchIssue(owner, repo, number);
      return { data: issue, summary: `#${issue.number}`, source: { label: `Issue #${issue.number}`, url: issue.url } };
    },
  },
};

/**
 * Ejecuta la herramienta que pidió la IA.
 * Nunca corta el chat: si algo falla, se le devuelve el error a la IA para que se lo explique al usuario.
 * @returns {{ log: object, content: string, source?: object }}
 */
export async function runTool(name, rawArgs, repoRef) {
  const start = Date.now();
  const log = { name, args: {}, status: "ok", summary: "" };

  try {
    const handler = HANDLERS[name];
    if (!handler) throw new AppError(`La herramienta ${name} no existe.`, 400);

    // La IA puede mandar argumentos inválidos: se validan como cualquier dato externo
    const parsed = handler.args.safeParse(safeJson(rawArgs));
    if (!parsed.success) throw new AppError(`Argumentos inválidos para ${name}: ${parsed.error.issues[0]?.message}`, 400);
    log.args = parsed.data;

    const { data, summary, source } = await handler.run(repoRef, parsed.data);
    log.summary = summary;
    return { log: { ...log, durationMs: Date.now() - start }, content: JSON.stringify(data), source };
  } catch (err) {
    if (!(err instanceof AppError)) throw err; // un bug nuestro sí corta: lo atrapa el errorHandler
    log.status = "error";
    log.summary = err.message;
    return { log: { ...log, durationMs: Date.now() - start }, content: JSON.stringify({ error: err.message }) };
  }
}

const preview = (body, truncated) =>
  body.length > PREVIEW_LENGTH || truncated ? `${body.slice(0, PREVIEW_LENGTH)}…` : body;

function safeJson(text) {
  try {
    return JSON.parse(text || "{}");
  } catch {
    return {};
  }
}
