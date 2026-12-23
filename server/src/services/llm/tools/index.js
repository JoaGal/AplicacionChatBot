// Herramientas que la IA puede usar. Cada una está en su archivo (nombre, descripción, argumentos y qué hace).
// Acá se arma la lista que se le muestra a OpenAI y se ejecuta la que elija.
import { z } from "zod";
import AppError from "../../../utils/AppError.js";
import classifyIssues from "./classifyIssues.js";
import getIssue from "./getIssue.js";
import listIssues from "./listIssues.js";
import listPullRequests from "./listPullRequests.js";

const TOOLS = [listIssues, listPullRequests, classifyIssues, getIssue];

/** La lista de herramientas en el formato que pide OpenAI (los argumentos salen del schema de Zod)  (sirven paramostrárselos a la IA y validar lo que manda)*/
export const TOOL_DEFINITIONS = TOOLS.map(({ name, description, args }) => {
  const { $schema, ...parameters } = z.toJSONSchema(args, { io: "input" }); // eslint-disable-line no-unused-vars
  return { type: "function", function: { name, description, parameters } };
});

/**
 * Ejecuta la herramienta que pidió la IA.
 * Nunca corta el chat: si algo falla, se le devuelve el error a la IA para que se lo explique al usuario.
 * @returns {{ log: object, content: string, source?: object, tokens?: object, block?: object }}
 */
export async function runTool(name, rawArgs, repoRef) {
  const start = Date.now();
  const log = { name, args: {}, status: "ok", summary: "" };

  try {
    const tool = TOOLS.find((t) => t.name === name);
    if (!tool) throw new AppError(`La herramienta ${name} no existe.`, 400);

    // La IA puede mandar argumentos inválidos: se validan como cualquier dato externo
    const parsed = tool.args.safeParse(parseJson(rawArgs));
    if (!parsed.success) throw new AppError(`Argumentos inválidos para ${name}: ${parsed.error.issues[0]?.message}`, 400);
    log.args = parsed.data;

    const { data, summary, source, tokens, block } = await tool.run(repoRef, parsed.data);
    log.summary = summary;
    return { log: { ...log, durationMs: Date.now() - start }, content: JSON.stringify(data), source, tokens, block };
  } catch (err) {
    if (!(err instanceof AppError)) throw err; // un bug nuestro sí corta: lo atrapa el errorHandler
    log.status = "error";
    log.summary = err.message;
    return { log: { ...log, durationMs: Date.now() - start }, content: JSON.stringify({ error: err.message }) };
  }
}

// La IA manda los argumentos como texto JSON; si viene mal escrito, se valida como vacío
function parseJson(text) {
  try {
    return JSON.parse(text || "{}");
  } catch {
    return {};
  }
}
