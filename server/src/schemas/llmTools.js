import { z } from "zod";

// Argumentos de las herramientas de la IA (ver services/llm/tools/).
// Sirven para dos cosas: generar la descripción que se le manda a OpenAI y validar lo que la IA responde.

export const listArgsSchema = z.object({
  state: z.enum(["open", "closed", "all"]).default("open").describe("Estado. Por defecto: open"),
  limit: z.coerce.number().int().min(1).max(20).default(10).describe("Cantidad, los más recientes primero. Por defecto: 10"),
});

export const classifyArgsSchema = z.object({
  limit: z.coerce.number().int().min(1).max(15).default(10).describe("Cantidad de issues. Por defecto: 10"),
});

export const issueArgsSchema = z.object({
  number: z.coerce.number().int().positive().describe("Número del issue, sin #"),
});
