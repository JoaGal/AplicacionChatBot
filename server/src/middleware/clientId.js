import { z } from "zod";

const clientIdSchema = z.uuid({ message: "Falta el header X-Client-Id o no es un UUID válido" });

/**
 * Identifica al navegador sin login: el cliente genera un UUID, lo guarda en localStorage
 * y lo manda en cada request. Todo lo que se guarda queda asociado a ese ID.
 */
export const requireClientId = (req, res, next) => {
  req.clientId = clientIdSchema.parse(req.get("X-Client-Id"));
  next();
};
