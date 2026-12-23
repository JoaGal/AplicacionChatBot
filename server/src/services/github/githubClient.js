// Hace los pedidos a la API de GitHub. Lo usan todas las funciones de esta carpeta.
import env from "../../config/env.js";
import logger from "../../config/logger.js";
import AppError from "../../utils/AppError.js";

const TIMEOUT_MS = 8000;

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "github-assistance",
  ...(env.GITHUB_TOKEN && { Authorization: `Bearer ${env.GITHUB_TOKEN}` }),
};

if (!env.GITHUB_TOKEN) {
  logger.warn("GITHUB_TOKEN no configurado: GitHub permite solo 60 consultas por hora");
}

export const repoPath = (owner, repo) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

/**
 * GET a GitHub. Valida la respuesta con el `schema` de Zod.
 * Si algo sale mal lanza un AppError con un mensaje para mostrarle al usuario.
 */
export async function githubGet(path, schema, query = {}) {
  const url = new URL(path, env.GITHUB_API_URL);
  //Une toda la url
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));

  // 1) Errores de conexión: GitHub no respondió
  let res;
  try {
    res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    if (err.name === "TimeoutError") throw new AppError("GitHub tardó demasiado en responder.", 504, { cause: err });
    throw new AppError("No se pudo conectar con GitHub.", 502, { cause: err });
  }

  // 2) Errores de la API: GitHub respondió con 4xx o 5xx
  if (!res.ok) throw githubError(res);

  // 3) Respuesta inválida: no es JSON o no tiene la forma esperada
  const data = await res.json().catch(() => null);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new AppError("GitHub devolvió datos con un formato inesperado.", 502, { cause: parsed.error });
  }
  return parsed.data;
}

/** Traduce el código de error de GitHub a un mensaje claro */
function githubError(res) {
  const { status } = res;

  // Cuota agotada: GitHub responde 403 o 429 y avisa a qué hora se renueva
  if (status === 403 || status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    const message =
      res.headers.get("x-ratelimit-remaining") === "0" && reset
        ? `Se alcanzó el límite de consultas a GitHub. Se renueva a las ${formatTime(reset)}.`
        : "GitHub está recibiendo demasiadas consultas. Probá de nuevo en unos segundos.";
    return new AppError(message, 503);
  }

  if (status === 404) return new AppError("No encontramos el repositorio. Revisá que exista y sea público.", 404);
  if (status === 410) return new AppError("Este repositorio tiene los issues desactivados.", 404);
  if (status === 401) return new AppError("El token de GitHub no es válido. Revisá GITHUB_TOKEN.", 500);
  return new AppError(`GitHub no está disponible en este momento (HTTP ${status}).`, 502);
}

// Hora de Argentina en formato 24 h. Ej: "18:27"
const formatTime = (unixSeconds) =>
  new Date(unixSeconds * 1000).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Argentina/Buenos_Aires",
  });
