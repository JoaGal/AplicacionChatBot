import env from "../../config/env.js";
import AppError from "../../utils/AppError.js";

/** Traduce los errores de OpenAI a un mensaje claro */
export function openAiError(err) {
  if (err.name === "APIConnectionTimeoutError") return new AppError("OpenAI tardó demasiado en responder.", 504, { cause: err });
  if (err.status === 401) return new AppError("La clave de OpenAI no es válida. Revisá OPENAI_API_KEY.", 500, { cause: err });
  if (err.status === 429 && err.code === "insufficient_quota") {
    return new AppError("La cuenta de OpenAI se quedó sin crédito.", 503, { cause: err });
  }
  if (err.status === 429) return new AppError("OpenAI está recibiendo demasiadas consultas. Probá en unos segundos.", 503, { cause: err });
  if (err.status === 404) return new AppError(`El modelo "${env.OPENAI_MODEL}" no existe. Revisá OPENAI_MODEL.`, 500, { cause: err });
  return new AppError("No se pudo conectar con OpenAI.", 502, { cause: err });
}
