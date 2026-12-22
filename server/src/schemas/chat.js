import { z } from "zod";

export const chatBodySchema = z.object({
  message: z.string().trim().min(1, "Escribí un mensaje").max(2000, "El mensaje puede tener hasta 2.000 caracteres"),
});
