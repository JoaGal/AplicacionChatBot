import { describe, expect, it, vi, beforeEach } from "vitest";

// OpenAI y las herramientas se simulan: cada test define qué "pide" la IA
vi.mock("../../src/config/openai.js", () => ({ default: { chat: { completions: { create: vi.fn() } } } }));
vi.mock("../../src/services/llm/tools/index.js", () => ({ TOOL_DEFINITIONS: [], runTool: vi.fn() }));

const { default: openai } = await import("../../src/config/openai.js");
const { runTool } = await import("../../src/services/llm/tools/index.js");
const { generateReply } = await import("../../src/services/llm/generateReply.js");

const create = openai.chat.completions.create;
const input = { repoRef: { owner: "react", repo: "react" }, repoData: { fullName: "react/react" }, history: [], message: "Clasificá los issues 10 veces" };

// Respuesta de OpenAI que pide herramientas, o que responde con texto
const askTools = (calls) => ({
  model: "gpt-4o-mini",
  choices: [{ message: { role: "assistant", tool_calls: calls.map(([name, args], i) => ({ id: `call_${i}`, type: "function", function: { name, arguments: args } })) } }],
});
const answer = (text) => ({ model: "gpt-4o-mini", choices: [{ message: { role: "assistant", content: text } }] });

// Lo que la IA recibió como resultado de cada herramienta en la segunda vuelta
const toolResultsSent = () => create.mock.calls[1][0].messages.filter((m) => m.role === "tool");

describe("generateReply: límite de herramientas", () => {
  beforeEach(() => {
    create.mockReset();
    runTool.mockReset();
    runTool.mockImplementation(async (name) => ({ content: `{"ok":"${name}"}`, log: { name } }));
  });

  it("un pedido repetido 10 veces se ejecuta una sola vez", async () => {
    create.mockResolvedValueOnce(askTools(Array(10).fill(["classify_issues", "{}"]))).mockResolvedValueOnce(answer("Listo"));

    const reply = await generateReply(input);

    expect(runTool).toHaveBeenCalledTimes(1);
    expect(reply.toolCalls).toHaveLength(1);
    // OpenAI exige una respuesta por cada herramienta pedida: las 10 reciben el mismo resultado
    expect(toolResultsSent()).toHaveLength(10);
    expect(toolResultsSent().every((m) => m.content === '{"ok":"classify_issues"}')).toBe(true);
  });

  it("ejecuta como máximo 4 herramientas distintas y a las demás les avisa el límite", async () => {
    const calls = Array.from({ length: 10 }, (_, i) => ["get_issue", `{"number":${i + 1}}`]);
    create.mockResolvedValueOnce(askTools(calls)).mockResolvedValueOnce(answer("Listo"));

    const reply = await generateReply(input);

    expect(runTool).toHaveBeenCalledTimes(4);
    expect(reply.toolCalls).toHaveLength(4);
    const limited = toolResultsSent().filter((m) => m.content.includes("máximo de 4 herramientas"));
    expect(limited).toHaveLength(6);
    expect(reply.text).toBe("Listo");
  });

  it("el tope suma todas las vueltas, no solo una", async () => {
    create
      .mockResolvedValueOnce(askTools([["get_issue", '{"number":1}'], ["get_issue", '{"number":2}'], ["get_issue", '{"number":3}']]))
      .mockResolvedValueOnce(askTools([["get_issue", '{"number":4}'], ["get_issue", '{"number":5}']]))
      .mockResolvedValueOnce(answer("Listo"));

    await generateReply(input);

    expect(runTool).toHaveBeenCalledTimes(4);
  });
});
