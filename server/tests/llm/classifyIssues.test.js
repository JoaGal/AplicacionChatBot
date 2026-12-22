import { beforeEach, describe, expect, it, vi } from "vitest";

// OpenAI y la base de datos se reemplazan por funciones falsas
vi.mock("../../src/config/openai.js", () => ({ default: { chat: { completions: { create: vi.fn() } } } }));
vi.mock("../../src/services/database/findClassifications.js", () => ({ findClassifications: vi.fn() }));
vi.mock("../../src/services/database/saveClassifications.js", () => ({ saveClassifications: vi.fn() }));

const openai = (await import("../../src/config/openai.js")).default;
const { findClassifications } = await import("../../src/services/database/findClassifications.js");
const { saveClassifications } = await import("../../src/services/database/saveClassifications.js");
const { classifyIssues } = await import("../../src/services/llm/classifyIssues.js");

const issue = (number, title) => ({ number, title, url: `https://github.com/a/b/issues/${number}`, labels: [], body: "", updatedAt: "2026-12-20T00:00:00Z" });
const classification = (number, extra = {}) => ({ number, type: "bug", priority: "medium", area: "hooks", reason: "Motivo", confidence: 0.8, suggestedLabels: ["bug"], ...extra });

// Respuesta falsa de OpenAI con el JSON de clasificación
const openAiReturns = (content) =>
  openai.chat.completions.create.mockResolvedValue({
    model: "gpt-4o-mini",
    usage: { prompt_tokens: 100, completion_tokens: 50 },
    choices: [{ message: { content: typeof content === "string" ? content : JSON.stringify(content) } }],
  });

beforeEach(() => vi.clearAllMocks());

describe("classifyIssues", () => {
  it("usa la caché y no llama a OpenAI si ningún issue cambió", async () => {
    findClassifications.mockResolvedValue({ cached: [{ ...classification(1), title: "A", url: "u" }], pending: [] });

    const result = await classifyIssues("a/b", [issue(1, "A")]);

    expect(openai.chat.completions.create).not.toHaveBeenCalled();
    expect(result).toMatchObject({ cachedCount: 1, model: null, tokens: { input: 0, output: 0 } });
  });

  it("pide JSON estructurado con ejemplos few-shot y guarda el resultado", async () => {
    findClassifications.mockResolvedValue({ cached: [], pending: [issue(1, "A")] });
    openAiReturns({ classifications: [classification(1)] });

    const result = await classifyIssues("a/b", [issue(1, "A")]);
    const request = openai.chat.completions.create.mock.calls[0][0];

    expect(request.response_format.type).toBe("json_schema");
    expect(request.messages.filter((m) => m.role === "assistant").length).toBeGreaterThan(0); // ejemplos few-shot
    expect(saveClassifications).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ model: "gpt-4o-mini", tokens: { input: 100, output: 50 } });
    expect(result.issues[0]).toMatchObject({ number: 1, title: "A", type: "bug" });
  });

  it("aplica las reglas después de la IA: descarta issues inventados y acota los valores", async () => {
    findClassifications.mockResolvedValue({ cached: [], pending: [issue(1, "A")] });
    openAiReturns({
      classifications: [
        classification(1, { confidence: 1.7, area: "  hooks  ", suggestedLabels: ["a", "b", "c", "d", "e", "f", "g"] }),
        classification(999), // no se mandó: se descarta
      ],
    });

    const { issues } = await classifyIssues("a/b", [issue(1, "A")]);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ confidence: 1, area: "hooks" });
    expect(issues[0].suggestedLabels).toHaveLength(5);
  });

  it("ordena por prioridad y destaca el de prioridad alta con más confianza", async () => {
    findClassifications.mockResolvedValue({ cached: [], pending: [issue(1, "A"), issue(2, "B"), issue(3, "C")] });
    openAiReturns({
      classifications: [
        classification(1, { priority: "low" }),
        classification(2, { priority: "high", confidence: 0.6 }),
        classification(3, { priority: "high", confidence: 0.9 }),
      ],
    });

    const result = await classifyIssues("a/b", [issue(1, "A"), issue(2, "B"), issue(3, "C")]);

    expect(result.issues.map((i) => i.priority)).toEqual(["high", "high", "low"]);
    expect(result.highlightedIssue).toBe(3);
  });

  it("JSON inválido de la IA → error claro y no se guarda nada", async () => {
    findClassifications.mockResolvedValue({ cached: [], pending: [issue(1, "A")] });
    openAiReturns({ classifications: [{ number: 1, type: "urgente" }] });

    await expect(classifyIssues("a/b", [issue(1, "A")])).rejects.toMatchObject({ statusCode: 502 });
    expect(saveClassifications).not.toHaveBeenCalled();
  });

  it("errores de OpenAI se traducen a mensajes claros", async () => {
    findClassifications.mockResolvedValue({ cached: [], pending: [issue(1, "A")] });
    openai.chat.completions.create.mockRejectedValue(Object.assign(new Error("quota"), { status: 429, code: "insufficient_quota" }));

    await expect(classifyIssues("a/b", [issue(1, "A")])).rejects.toMatchObject({ statusCode: 503, message: "La cuenta de OpenAI se quedó sin crédito." });
  });
});
