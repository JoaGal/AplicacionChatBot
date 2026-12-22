import { describe, expect, it } from "vitest";
import { chatBodySchema } from "../../src/schemas/chat.js";
import { feedbackBodySchema } from "../../src/schemas/conversations.js";
import { repoParamsSchema } from "../../src/schemas/github.js";
import { listArgsSchema } from "../../src/schemas/llmTools.js";

describe("chatBodySchema (mensaje del chat)", () => {
  it("acepta un mensaje y le saca los espacios de los costados", () => {
    expect(chatBodySchema.parse({ message: "  hola  " })).toEqual({ message: "hola" });
  });

  it("rechaza un mensaje vacío o de solo espacios", () => {
    expect(chatBodySchema.safeParse({ message: "   " }).success).toBe(false);
  });

  it("rechaza más de 2.000 caracteres", () => {
    expect(chatBodySchema.safeParse({ message: "a".repeat(2001) }).success).toBe(false);
  });
});

describe("repoParamsSchema (owner/repo de la URL)", () => {
  it("acepta nombres válidos de GitHub", () => {
    expect(repoParamsSchema.safeParse({ owner: "vercel", repo: "next.js" }).success).toBe(true);
  });

  it("rechaza un owner que empieza con guion o caracteres raros", () => {
    expect(repoParamsSchema.safeParse({ owner: "-vercel", repo: "next.js" }).success).toBe(false);
    expect(repoParamsSchema.safeParse({ owner: "ver cel", repo: "next.js" }).success).toBe(false);
  });
});

describe("feedbackBodySchema (voto)", () => {
  it("acepta up, down y null (quitar el voto)", () => {
    for (const value of ["up", "down", null]) expect(feedbackBodySchema.safeParse({ value }).success).toBe(true);
  });

  it("rechaza cualquier otro valor", () => {
    expect(feedbackBodySchema.safeParse({ value: "meh" }).success).toBe(false);
  });
});

describe("listArgsSchema (argumentos que manda la IA)", () => {
  it("completa los valores por defecto", () => {
    expect(listArgsSchema.parse({})).toEqual({ state: "open", limit: 10 });
  });

  it("convierte números que vienen como texto", () => {
    expect(listArgsSchema.parse({ limit: "5" }).limit).toBe(5);
  });

  it("rechaza un limit fuera de rango", () => {
    expect(listArgsSchema.safeParse({ limit: 500 }).success).toBe(false);
  });
});
