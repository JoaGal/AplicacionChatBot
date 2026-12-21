import AppError from "./AppError.js";

/**
 * Falla al consumir una API externa.
 * `kind` permite que las tools decidan qué hacer (ej: NOT_FOUND → avisarle al LLM
 * que la ciudad no existe en vez de cortar la conversación con un error).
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

class ExternalApiError extends AppError {
  constructor({ service, kind, message, upstreamStatus, cause }) {
    super(message, STATUS_BY_KIND[kind] ?? 502, { cause });
    this.name = "ExternalApiError";
    this.service = service;
    this.kind = kind;
    this.upstreamStatus = upstreamStatus;
  }
}

export default ExternalApiError;
