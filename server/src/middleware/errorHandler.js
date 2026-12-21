import { ZodError } from "zod";
import AppError from "../utils/AppError.js";
import ExternalApiError from "../utils/ExternalApiError.js";

// Express 5 reenvía acá los errores de handlers async sin necesidad de try/catch.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const requestId = req.id;

  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Datos inválidos", details: err.issues, requestId });
  }

  // Errores de express.json()
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El body no es un JSON válido", requestId });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "El body es demasiado grande", requestId });
  }

  if (err instanceof ExternalApiError) {
    // Falla esperada de un servicio externo: se loguea resumida, sin stack
    req.log.warn({ service: err.service, kind: err.kind, upstreamStatus: err.upstreamStatus, reason: err.message }, "Falla de API externa");
    return res.status(err.statusCode).json({ error: err.message, requestId });
  }

  if (err instanceof AppError) {
    // Los 5xx (ej: falla de la base de datos) se registran con la causa original
    if (err.statusCode >= 500) req.log.error({ reason: err.message, cause: err.cause?.message ?? err.cause }, "Error del servidor");
    return res.status(err.statusCode).json({ error: err.message, requestId });
  }

  req.log.error({ err }, "Error no controlado");
  res.status(500).json({ error: "Error interno del servidor", requestId });
};

export default errorHandler;
