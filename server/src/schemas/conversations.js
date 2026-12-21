import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.uuid({ message: "ID inválido" }),
});

// null quita el voto
export const feedbackBodySchema = z.object({
  value: z.enum(["up", "down"]).nullable(),
});
