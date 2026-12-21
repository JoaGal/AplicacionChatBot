import AppError from "./AppError.js";

/**
 * Falla al consumir una API externa.
 * `kind` permite que las tools decidan qué hacer (ej: NOT_FOUND → avisarle al LLM
 * que el repositorio no existe en vez de cortar la conversación con un error).
 */
export const ExternalErrorKind = Object.freeze({
  TIMEOUT: "TIMEOUT",
  NETWORK: "NETWORK",
  RATE_LIMITED: "RATE_LIMITED",
  NOT_FOUND: "NOT_FOUND",
  CLIENT_ERROR: "CLIENT_ERROR",
  SERVER_ERROR: "SERVER_ERROR",
  INVALID_RESPONSE: "INVALID_RESPONSE",
});

const STATUS_BY_KIND = {
  TIMEOUT: 504,
  RATE_LIMITED: 503,
};

const RETRYABLE_KINDS = new Set([
  ExternalErrorKind.TIMEOUT,
  ExternalErrorKind.NETWORK,
  ExternalErrorKind.RATE_LIMITED,
  ExternalErrorKind.SERVER_ERROR,
]);

class ExternalApiError extends AppError {
  /**
   * @param {{
   *   service: string, kind: string, message: string,
   *   upstreamStatus?: number, cause?: unknown,
   *   retryable?: boolean,   // por defecto según `kind`
   *   resetAt?: string,      // ISO: cuándo se renueva la cuota (rate limit)
   * }} params
   */
  constructor({ service, kind, message, upstreamStatus, cause, retryable, resetAt }) {
    super(message, STATUS_BY_KIND[kind] ?? 502, { cause });
    this.name = "ExternalApiError";
    this.service = service;
    this.kind = kind;
    this.upstreamStatus = upstreamStatus;
    this.retryable = retryable ?? RETRYABLE_KINDS.has(kind);
    this.resetAt = resetAt;
  }
}

export default ExternalApiError;
