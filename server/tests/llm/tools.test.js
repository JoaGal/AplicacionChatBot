import { describe, expect, it, vi } from "vitest";
import AppError from "../../src/utils/AppError.js";

// Las herramientas llaman a GitHub: se reemplazan por funciones falsas
vi.mock("../../src/services/github/fetchIssues.js", () => ({ fetchIssues: vi.fn() }));
vi.mock("../../src/services/github/fetchIssue.js", () => ({ fetchIssue: vi.fn() }));

const { fetchIssues } = await import("../../src/services/github/fetchIssues.js");
const { fetchIssue } = await import("../../src/services/github/fetchIssue.js");
const { runTool, TOOL_DEFINITIONS } = await import("../../src/services/llm/tools/index.js");

const repoRef = { owner: "facebook", repo: "react" };

describe("TOOL_DEFINITIONS (lista para OpenAI)", () => {
  it("tiene las 4 herramientas con sus parámetros en JSON Schema", () => {
    expect(TOOL_DEFINITIONS.map((t) => t.function.name)).toEqual(["list_issues", "list_pull_requests", "classify_issues", "get_issue"]);
    const getIssue = TOOL_DEFINITIONS.find((t) => t.function.name === "get_issue");
    expect(getIssue.function.parameters).toMatchObject({ type: "object", required: ["number"] });
  });
});

describe("runTool", () => {
  it("ejecuta la herramienta con los argumentos validados y devuelve la fuente", async () => {
    fetchIssues.mockResolvedValue([{ number: 1, title: "Bug", body: "x".repeat(500), bodyTruncated: false }]);

    const result = await runTool("list_issues", '{"limit": 3}', repoRef);

    expect(fetchIssues).toHaveBeenCalledWith("facebook", "react", { state: "open", limit: 3 });
    expect(result.log).toMatchObject({ name: "list_issues", args: { state: "open", limit: 3 }, status: "ok", summary: "1 issues" });
    expect(result.source.url).toBe("https://github.com/facebook/react/issues");
    // A la IA solo le llega el comienzo de la descripción
    expect(JSON.parse(result.content)[0].body).toHaveLength(300);
  });

  it("argumentos inválidos → error para la IA, sin llamar a GitHub", async () => {
    fetchIssues.mockClear();
    const result = await runTool("list_issues", '{"limit": 500}', repoRef);

    expect(fetchIssues).not.toHaveBeenCalled();
    expect(result.log.status).toBe("error");
    expect(JSON.parse(result.content).error).toContain("Argumentos inválidos");
  });

  it("JSON mal escrito → se usan los valores por defecto", async () => {
    fetchIssues.mockResolvedValue([]);
    const result = await runTool("list_issues", "{no es json", repoRef);
    expect(result.log.args).toEqual({ state: "open", limit: 10 });
  });

  it("herramienta que no existe → error para la IA", async () => {
    const result = await runTool("delete_repo", "{}", repoRef);
    expect(JSON.parse(result.content).error).toContain("no existe");
  });

  it("si GitHub falla, el error vuelve a la IA y no corta el chat", async () => {
    fetchIssue.mockRejectedValue(new AppError("No existe el issue #999 en este repositorio.", 404));
    const result = await runTool("get_issue", '{"number": 999}', repoRef);

    expect(result.log).toMatchObject({ status: "error", summary: "No existe el issue #999 en este repositorio." });
  });

  it("un bug nuestro (no AppError) sí corta: lo atrapa el errorHandler", async () => {
    fetchIssue.mockRejectedValue(new TypeError("x is undefined"));
    await expect(runTool("get_issue", '{"number": 1}', repoRef)).rejects.toThrow(TypeError);
  });
});
