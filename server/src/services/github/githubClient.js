// Cómo hablar con GitHub: lo usan todas las funciones de esta carpeta
import env from "../../config/env.js";
import logger from "../../config/logger.js";
import AppError from "../../utils/AppError.js";
import ExternalApiError, { ExternalErrorKind } from "../../utils/ExternalApiError.js";
import { fetchWithTimeout } from "../../utils/fetchWithTimeout.js";

const SERVICE = "GitHub";

const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "github-assistance",
  ...(env.GITHUB_TOKEN && { Authorization: `Bearer ${env.GITHUB_TOKEN}` }),
};

if (!env.GITHUB_TOKEN) {
  logger.warn("GITHUB_TOKEN no configurado: la API de GitHub permite solo 60 requests por hora");
}

const formatTime = (date) =>
  date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Argentina/Buenos_Aires" });

/**
 * GitHub avisa que se agotó la cuota con 403 (no siempre 429) y `x-ratelimit-remaining: 0`.
 * Esa cuota se renueva recién a la hora indicada, así que no se reintenta.
 */
function mapGithubError(res, error) {
  if (res.status !== 403 && res.status !== 429) return undefined;

  if (res.headers.get("x-ratelimit-remaining") === "0") {
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    const resetAt = reset > 0 ? new Date(reset * 1000) : null;
    return new ExternalApiError({
      service: SERVICE,
      kind: ExternalErrorKind.RATE_LIMITED,
      upstreamStatus: res.status,
      retryable: false,
      resetAt: resetAt?.toISOString(),
      message: resetAt
        ? `Se alcanzó el límite de consultas a GitHub. Se renueva a las ${formatTime(resetAt)}.`
        : "Se alcanzó el límite de consultas a GitHub. Probá de nuevo más tarde.",
    });
  }

  // Límite secundario (muchas consultas seguidas): GitHub manda Retry-After
  if (res.headers.has("retry-after")) {
    return new ExternalApiError({
      service: SERVICE,
      kind: ExternalErrorKind.RATE_LIMITED,
      upstreamStatus: res.status,
      message: "GitHub está recibiendo demasiadas consultas. Probá de nuevo en unos segundos.",
    });
  }

  return error;
}

/** GET a la API de GitHub. `schema` valida la respuesta con Zod. */
export function githubGet(path, { schema, query } = {}) {
  const url = new URL(path, env.GITHUB_API_URL);
  for (const [key, value] of Object.entries(query ?? {})) url.searchParams.set(key, String(value));
  return fetchWithTimeout(url, { service: SERVICE, headers, schema, mapErrorResponse: mapGithubError });
}

export const repoPath = (owner, repo) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

/** Convierte los errores de "no existe" de GitHub en mensajes claros para el usuario */
export function toRepoError(err, fullName) {
  if (!(err instanceof ExternalApiError)) return err;
  if (err.kind === ExternalErrorKind.NOT_FOUND) {
    return new AppError(`No encontramos el repositorio ${fullName}. Revisá que exista y sea público.`, 404, { cause: err });
  }
  if (err.upstreamStatus === 410) {
    return new AppError(`El repositorio ${fullName} tiene los issues desactivados.`, 404, { cause: err });
  }
  return err;
}
