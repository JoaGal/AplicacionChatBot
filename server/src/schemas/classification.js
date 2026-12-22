import { z } from "zod";

// Formato que tiene que devolver OpenAI al clasificar issues.
// Se manda a OpenAI como JSON Schema (structured outputs) y se vuelve a validar con Zod al recibirlo.
export const classificationSchema = z.object({
  classifications: z.array(
    z.object({
      number: z.number().int(),
      type: z.enum(["bug", "feature", "docs", "question"]),
      priority: z.enum(["high", "medium", "low"]),
      area: z.string(),
      reason: z.string(),
      confidence: z.number(),
      suggestedLabels: z.array(z.string()),
    }),
  ),
});
