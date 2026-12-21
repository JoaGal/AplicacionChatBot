import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import logger from "../config/logger.js";

const REQUEST_ID_HEADER = "x-request-id";

const httpLogger = pinoHttp({
  logger,
  // Reutiliza el id si viene del cliente/proxy para poder seguir un request de punta a punta
  genReqId: (req, res) => {
    const incoming = req.headers[REQUEST_ID_HEADER];
    const id = typeof incoming === "string" && incoming.length <= 128 ? incoming : randomUUID();
    res.setHeader("X-Request-Id", id);
    return id;
  },
  customLogLevel: (req, res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  autoLogging: { ignore: (req) => req.url === "/api/health" },
  // El detalle del error ya lo registra el errorHandler; acá solo queda el resumen del request
  customErrorObject: (req, res, error, val) => ({ ...val, err: undefined }),
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});

export default httpLogger;
