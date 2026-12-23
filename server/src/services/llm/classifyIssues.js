import { zodResponseFormat } from "openai/helpers/zod";
import openai from "../../config/openai.js";
import env from "../../config/env.js";
import { classificationSchema } from "../../schemas/classification.js";
import AppError from "../../utils/AppError.js";
import { findClassifications } from "../database/findClassifications.js";
import { saveClassifications } from "../database/saveClassifications.js";
import { openAiError } from "./openAiError.js";
import { CLASSIFY_PROMPT, FEW_SHOT_EXAMPLES } from "./prompts/classifyPrompt.js";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

/**
 * Clasifica issues por tipo, prioridad y área.
 * Los que ya se clasificaron y no cambiaron en GitHub salen de la caché (no se gasta OpenAI).
 *
 * @param {string} repoFullName  "owner/repo"
 * @param {Array} issues         issues de fetchIssues
 * @returns issues clasificados (prioridad alta primero), el destacado, cuántos salieron de la caché, modelo y tokens
 */
export async function classifyIssues(repoFullName, issues) {
  // Almacendados y pendigs
  const { cached, pending } = await findClassifications(repoFullName, issues);
  let fresh = [];
  let tokens = { input: 0, output: 0 };
  let model = null;

  if (pending.length > 0) {
    const result = await askOpenAI(pending);
    tokens = result.tokens;
    model = result.model;

    // Lógica de negocio después del LLM: solo se aceptan los issues que se mandaron,
    // y los valores se acotan aunque el JSON sea válido
    const byNumber = new Map(pending.map((issue) => [issue.number, issue]));
    const valid = result.classifications
      .filter((c) => byNumber.has(c.number))
      .map((c) => ({
        ...c,
        area: c.area.trim().slice(0, 40) || "general",
        reason: c.reason.trim().slice(0, 300),
        confidence: Math.min(1, Math.max(0, Math.round(c.confidence * 100) / 100)),
        suggestedLabels: c.suggestedLabels.slice(0, 5),
      }));

    await saveClassifications(
      repoFullName,
      model,
      valid.map((c) => ({ issue: byNumber.get(c.number), ...c })),
    );
    fresh = valid.map((c) => ({ ...c, title: byNumber.get(c.number).title, url: byNumber.get(c.number).url }));
  }

  // Prioridad alta primero; a igual prioridad, el más nuevo primero
  const classified = [...cached, ...fresh].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.number - a.number,
  );

  // Se destaca el de prioridad alta con más confianza
  const highlighted = classified.filter((i) => i.priority === "high").sort((a, b) => b.confidence - a.confidence)[0];

  return { issues: classified, highlightedIssue: highlighted?.number, cachedCount: cached.length, model, tokens };
}

//Arma - manda - revisa antes de usarla
async function askOpenAI(issues) {
  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      temperature: 0, // la misma entrada tiene que dar la misma clasificación
      response_format: zodResponseFormat(classificationSchema, "issue_triage"),
      messages: [
        { role: "system", content: CLASSIFY_PROMPT },
        // Few-shot: ejemplos resueltos para que el criterio sea consistente
        ...FEW_SHOT_EXAMPLES.flatMap(({ input, output }) => [
          { role: "user", content: JSON.stringify(input) },
          { role: "assistant", content: JSON.stringify(output) },
        ]),
        { role: "user", content: JSON.stringify(issues.map(toPromptIssue)) },
      ],
    });
  } catch (err) {
    throw openAiError(err);
  }

  // Validación con Zod: aunque OpenAI respete el formato, no se usa nada sin validar
  let json = null;
  try {
    json = JSON.parse(completion.choices[0]?.message?.content ?? "");
  } catch {
    // queda en null y falla la validación de abajo
  }
  const parsed = classificationSchema.safeParse(json);
  if (!parsed.success) throw new AppError("La IA devolvió una clasificación con un formato inválido.", 502, { cause: parsed.error });

  return {
    classifications: parsed.data.classifications,
    model: completion.model,
    tokens: { input: completion.usage?.prompt_tokens ?? 0, output: completion.usage?.completion_tokens ?? 0 },
  };
}

// Solo lo que hace falta para clasificar (menos tokens)
const toPromptIssue = (issue) => ({
  number: issue.number,
  title: issue.title,
  labels: issue.labels,
  body: issue.body.slice(0, 800),
});
