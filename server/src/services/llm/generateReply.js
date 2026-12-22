import openai from "../../config/openai.js";
import env from "../../config/env.js";
import AppError from "../../utils/AppError.js";
import { runTool, TOOL_DEFINITIONS } from "./tools.js";

// Cuántos mensajes anteriores se mandan al LLM (para que recuerde la charla sin gastar tokens de más)
const HISTORY_LIMIT = 20;
// Máximo de vueltas con OpenAI por mensaje: evita que la IA pida herramientas sin fin
const MAX_ROUNDS = 4;

/**
 * Responde el mensaje del usuario. La IA puede pedir herramientas (issues, PRs...):
 * se ejecutan, se le devuelve el resultado y se le vuelve a preguntar, hasta que responde con texto.
 *
 * @param {object} repoRef   { owner, repo }
 * @param {object} repoData  datos actuales del repo (de fetchRepo)
 * @param {Array} history    mensajes anteriores de la conversación (de listMessages)
 * @param {string} message   lo que escribió el usuario
 * @returns texto, modelo, tokens, herramientas usadas, fuentes y vueltas
 */
export async function generateReply({ repoRef, repoData, history, message }) {
  const messages = [
    { role: "system", content: systemPrompt(repoData) },
    ...history.slice(-HISTORY_LIMIT).map((m) => ({ role: m.role, content: textOf(m.content) })),
    { role: "user", content: message },
  ];

  const toolCalls = [];
  const sources = new Map(); // por url, para no repetir fuentes
  const tokens = { input: 0, output: 0 };
  let model = env.OPENAI_MODEL;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    // En la última vuelta ya no puede pedir herramientas: tiene que responder
    const completion = await askOpenAI(messages, round === MAX_ROUNDS);
    model = completion.model;
    tokens.input += completion.usage?.prompt_tokens ?? 0;
    tokens.output += completion.usage?.completion_tokens ?? 0;

    const reply = completion.choices[0]?.message;

    // Respondió con texto: listo
    if (!reply?.tool_calls?.length) {
      return {
        text: reply?.content?.trim() || "No pude generar una respuesta. Probá reformular la pregunta.",
        model,
        tokens,
        toolCalls,
        sources: [...sources.values()],
        rounds: round,
      };
    }

    // Pidió herramientas: se ejecutan (en paralelo) y se le devuelven los resultados
    messages.push(reply);
    const results = await Promise.all(
      reply.tool_calls.map((call) => runTool(call.function.name, call.function.arguments, repoRef)),
    );
    results.forEach((result, i) => {
      toolCalls.push(result.log);
      if (result.source) sources.set(result.source.url, result.source);
      messages.push({ role: "tool", tool_call_id: reply.tool_calls[i].id, content: result.content });
    });
  }
}

async function askOpenAI(messages, lastRound) {
  try {
    return await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      tools: TOOL_DEFINITIONS,
      tool_choice: lastRound ? "none" : "auto", // "auto": la IA decide si usa herramientas y cuáles
      temperature: 0.3, // respuestas más precisas y menos "creativas"
      max_completion_tokens: 800,
    });
  } catch (err) {
    throw openAiError(err);
  }
}

function systemPrompt(repo) {
  return `Sos GitHub Assistance, un asistente que ayuda a mantenedores a hacer triage de repositorios de GitHub.

Reglas:
- Respondé siempre en español, de forma breve y concreta.
- Escribí en texto plano: sin Markdown (nada de **, # ni tablas). Para listas usá guiones al principio de la línea.
- Abajo tenés los datos generales del repositorio. Para issues o pull requests, usá las herramientas: no respondas de memoria.
- Elegí la herramienta según la pregunta: list_issues para bugs, pedidos o problemas; list_pull_requests para PRs; get_issue para un issue puntual.
- Las listas traen los más recientes. Si la respuesta depende de eso, aclaralo (por ejemplo: "de los últimos 10 issues...").
- Cuando menciones un issue o PR, escribí su número con # (por ejemplo #123).
- No inventes números, issues ni personas. Si una herramienta devuelve un error, explicáselo al usuario con tus palabras.
- Si la pregunta no tiene nada que ver con el repositorio o con GitHub, explicá amablemente que solo podés ayudar con eso.

Datos actuales del repositorio (de la API de GitHub):
${JSON.stringify(repo, null, 2)}`;
}

// Los mensajes se guardan como bloques (texto, ficha, tabla...). Al LLM solo se le manda el texto.
const textOf = (blocks) =>
  blocks
    .filter((b) => b.kind === "text")
    .map((b) => b.text)
    .join("\n");

/** Traduce los errores de OpenAI a un mensaje claro */
function openAiError(err) {
  if (err.name === "APIConnectionTimeoutError") return new AppError("OpenAI tardó demasiado en responder.", 504, { cause: err });
  if (err.status === 401) return new AppError("La clave de OpenAI no es válida. Revisá OPENAI_API_KEY.", 500, { cause: err });
  if (err.status === 429 && err.code === "insufficient_quota") {
    return new AppError("La cuenta de OpenAI se quedó sin crédito.", 503, { cause: err });
  }
  if (err.status === 429) return new AppError("OpenAI está recibiendo demasiadas consultas. Probá en unos segundos.", 503, { cause: err });
  if (err.status === 404) return new AppError(`El modelo "${env.OPENAI_MODEL}" no existe. Revisá OPENAI_MODEL.`, 500, { cause: err });
  return new AppError("No se pudo conectar con OpenAI.", 502, { cause: err });
}
