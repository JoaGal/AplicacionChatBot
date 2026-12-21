import { rateLimit } from "express-rate-limit";
import { Ratelimit } from "@upstash/ratelimit";
import redis from "../config/redis.js";
import logger from "../config/logger.js";

/**
 * Crea un rate limiter por IP.
 * - Con Upstash configurado: contador compartido en Redis (necesario en serverless,
 *   donde cada instancia tiene su propia memoria).
 * - Sin Upstash: contador en memoria. Sirve para desarrollo local.
 */
const createLimiter = ({ name, limit, windowSeconds, message }) => {
  if (!redis) {
    return rateLimit({
      windowMs: windowSeconds * 1000,
      limit,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: message },
    });
  }

  const ratelimit = new Ratelimit({
    redis,
    prefix: `ratelimit:${name}`,
    limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
    // Cache local de identificadores ya bloqueados: evita ir a Redis en cada request rechazado
    ephemeralCache: new Map(),
    timeout: 1000,
  });

  return async (req, res, next) => {
    try {
      const { success, remaining, reset } = await ratelimit.limit(req.ip ?? "unknown");
      const resetSeconds = Math.max(0, Math.ceil((reset - Date.now()) / 1000));

      res.setHeader("RateLimit", `limit=${limit}, remaining=${remaining}, reset=${resetSeconds}`);
      res.setHeader("RateLimit-Policy", `${limit};w=${windowSeconds}`);

      if (!success) {
        res.setHeader("Retry-After", resetSeconds);
        return res.status(429).json({ error: message });
      }
    } catch (err) {
      // Fail-open: si Redis falla no se corta el servicio, solo se pierde el límite
      // No se loguea `err` completo: el mensaje de Upstash incluye el script Lua entero
      req.log?.warn({ limiter: name, errorType: err?.name }, "Rate limiter no disponible, request permitido");
    }

    next();
  };
};

if (!redis) {
  logger.warn("Upstash no configurado: rate limit en memoria (no apto para serverless)");
}

export const generalLimiter = createLimiter({
  name: "general",
  limit: 60,
  windowSeconds: 60,
  message: "Demasiadas solicitudes, probá de nuevo en un minuto.",
});

// Más estricto: cada request a este endpoint consume tokens del LLM
export const chatLimiter = createLimiter({
  name: "chat",
  limit: 10,
  windowSeconds: 60,
  message: "Estás enviando mensajes muy rápido, esperá un momento.",
});
