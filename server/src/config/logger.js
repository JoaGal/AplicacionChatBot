import pino from "pino";
import env from "./env.js";

const isDev = env.NODE_ENV === "development";

const logger = pino({
  level: env.LOG_LEVEL,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "*.apiKey", "*.token"],
    censor: "[REDACTED]",
  },
  // pino-pretty es devDependency: en producción se loguea JSON plano
  ...(isDev && {
    transport: {
      target: "pino-pretty",
      options: { colorize: true, translateTime: "SYS:HH:MM:ss", ignore: "pid,hostname" },
    },
  }),
});

export default logger;
