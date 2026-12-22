import openai from "../../config/openai.js";
import env from "../../config/env.js";
import AppError from "../../utils/AppError.js";

// Cuántos mensajes anteriores se mandan al LLM (para que recuerde la charla sin gastar tokens de más)
const HISTORY_LIMIT = 20;

/**
 * Le pide a OpenAI la respuesta del asistente. Devuelve el texto, el modelo usado y los tokens.
 * @param {object} repo      datos actuales del repo (de fetchRepo)
 * @param {Array} history    mensajes anteriores de la conversación (de listMessages)
 * @param {string} message   lo que escribió el usuario
 */
export async function generateReply({ repo, history, message }) {
  const messages = [
    { role: "system", content: systemPrompt(repo) },
    ...history.slice(-HISTORY_LIMIT).map((m) => ({ role: m.role, content: textOf(m.content) })),
    { role: "user", content: message },
  ];

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      temperature: 0.3, // respuestas más precisas y menos "creativas"
      max_completion_tokens: 800,
    });
  } catch (err) {
    throw openAiError(err);
  }

  return {
    text: completion.choices[0]?.message?.content?.trim() || "No pude generar una respuesta. Probá reformular la pregunta.",
    model: completion.model,
    tokens: { input: completion.usage?.prompt_tokens ?? 0, output: completion.usage?.completion_tokens ?? 0 },
  };
}

function systemPrompt(repo) {
  return `Sos GitHub Assistance, un asistente que ayuda a mantenedores a hacer triage de repositorios de GitHub.

Reglas:
- Respondé siempre en español, de forma breve y concreta.
- Escribí en texto plano: sin Markdown (nada de **, # ni tablas). Para listas usá guiones al principio de la línea.
- Usá solo los datos del repositorio que están abajo. No inventes números, issues ni personas.
- Si te preguntan algo que no está en esos datos (por ejemplo, el detalle de un issue), decí que todavía no podés consultarlo.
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
