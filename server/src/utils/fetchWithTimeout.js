import ExternalApiError, { ExternalErrorKind } from "./ExternalApiError.js";
import logger from "../config/logger.js";

// Peor caso con los defaults (GET): 5s + backoff + 5s ≈ 10.5s.
// Mantenerlo bien por debajo del límite de duración de la función en Vercel.
const DEFAULT_TIMEOUT_MS = 5000;
const DEFAULT_GET_RETRIES = 1;
const MAX_RETRY_AFTER_MS = 5000;
const BASE_BACKOFF_MS = 400;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry-After puede venir en segundos o como fecha HTTP
const parseRetryAfter = (header) => {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return seconds * 1000;
  const date = Date.parse(header);
  return Number.isNaN(date) ? null : Math.max(0, date - Date.now());
};

const kindFromStatus = (status) => {
  if (status === 404) return ExternalErrorKind.NOT_FOUND;
  if (status === 429) return ExternalErrorKind.RATE_LIMITED;
  if (status >= 500) return ExternalErrorKind.SERVER_ERROR;
  return ExternalErrorKind.CLIENT_ERROR;
};

/**
 * fetch para APIs externas que devuelve JSON.
 *
 * - Corta a los `timeoutMs` (por intento).
 * - Reintenta timeouts, errores de red, 429 y 5xx con backoff exponencial;
 *   en 429 respeta Retry-After (con tope).
 * - Por defecto solo reintenta GET/HEAD para no duplicar efectos.
 * - Si se pasa `schema` (Zod), valida la respuesta.
 * - `mapErrorResponse(res, error)` permite que cada API ajuste el error
 *   (ej: GitHub responde 403 cuando se agota la cuota, no 429).
 * - No reintenta si el servidor pide esperar más que MAX_RETRY_AFTER_MS.
 * - Siempre falla con ExternalApiError.
 *
 * @param {string | URL} url
 * @param {RequestInit & {
 *   service: string,
 *   timeoutMs?: number,
 *   retries?: number,
 *   schema?: import("zod").ZodType,
 *   mapErrorResponse?: (res: Response, error: ExternalApiError) => ExternalApiError | undefined,
 * }} options
 */
export async function fetchWithTimeout(url, options) {
  const { service, timeoutMs = DEFAULT_TIMEOUT_MS, retries, schema, signal, mapErrorResponse, ...init } = options;
  const method = (init.method ?? "GET").toUpperCase();
  const maxRetries = retries ?? (method === "GET" || method === "HEAD" ? DEFAULT_GET_RETRIES : 0);

  for (let attempt = 0; ; attempt++) {
    let error;
    let retryAfterMs = null;

    try {
      const timeoutSignal = AbortSignal.timeout(timeoutMs);
      const res = await fetch(url, {
        ...init,
        method,
        signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
      });

      if (res.ok) {
        return await parseBody(res, { service, schema });
      }

      retryAfterMs = parseRetryAfter(res.headers.get("retry-after"));
      error = new ExternalApiError({
        service,
        kind: kindFromStatus(res.status),
        upstreamStatus: res.status,
        message: messageForStatus(service, res.status),
      });
      error = mapErrorResponse?.(res, error) ?? error;
      // Se descarta el body para liberar la conexión
      await res.body?.cancel();
    } catch (err) {
      if (err instanceof ExternalApiError) throw err; // viene de parseBody: no se reintenta
      if (signal?.aborted) throw err; // cancelado por quien llamó

      const isTimeout = err.name === "TimeoutError";
      error = new ExternalApiError({
        service,
        kind: isTimeout ? ExternalErrorKind.TIMEOUT : ExternalErrorKind.NETWORK,
        message: isTimeout
          ? `${service} tardó demasiado en responder`
          : `No se pudo conectar con ${service}`,
        cause: err,
      });
    }

    if (attempt >= maxRetries || !error.retryable) throw error;
    if (retryAfterMs !== null && retryAfterMs > MAX_RETRY_AFTER_MS) throw error;

    const backoff = BASE_BACKOFF_MS * 2 ** attempt;
    const delay = Math.min(retryAfterMs ?? backoff, MAX_RETRY_AFTER_MS);
    logger.debug({ service, attempt: attempt + 1, delay, kind: error.kind }, "Reintentando API externa");
    await sleep(delay);
  }
}

async function parseBody(res, { service, schema }) {
  let data;
  try {
    data = await res.json();
  } catch (err) {
    throw new ExternalApiError({
      service,
      kind: ExternalErrorKind.INVALID_RESPONSE,
      upstreamStatus: res.status,
      message: `${service} devolvió una respuesta que no es JSON`,
      cause: err,
    });
  }

  if (!schema) return data;

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ExternalApiError({
      service,
      kind: ExternalErrorKind.INVALID_RESPONSE,
      upstreamStatus: res.status,
      message: `${service} devolvió datos con un formato inesperado`,
      cause: parsed.error,
    });
  }
  return parsed.data;
}

function messageForStatus(service, status) {
  if (status === 404) return `${service} no encontró el recurso solicitado`;
  if (status === 429) return `${service} está saturado, probá de nuevo en unos segundos`;
  if (status === 401 || status === 403) return `Error de autenticación con ${service}`;
  if (status >= 500) return `${service} no está disponible en este momento`;
  return `${service} rechazó la solicitud (HTTP ${status})`;
}
