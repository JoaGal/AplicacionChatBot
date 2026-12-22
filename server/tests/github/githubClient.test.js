import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { githubGet } from "../../src/services/github/githubClient.js";

// fetch falso: cada test decide qué "responde GitHub"
const mockFetch = (response) => vi.stubGlobal("fetch", vi.fn(async () => response));
const jsonResponse = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers });

const schema = z.object({ name: z.string() });

afterEach(() => vi.unstubAllGlobals());

describe("githubGet", () => {
  it("devuelve los datos validados cuando GitHub responde bien", async () => {
    mockFetch(jsonResponse(200, { name: "react", extra: true }));
    await expect(githubGet("/repos/facebook/react", schema)).resolves.toEqual({ name: "react" });
  });

  it("agrega los parámetros a la URL", async () => {
    mockFetch(jsonResponse(200, { name: "react" }));
    await githubGet("/search/issues", schema, { q: "is:pr", per_page: 1 });
    expect(fetch.mock.calls[0][0].toString()).toBe("https://api.github.test/search/issues?q=is%3Apr&per_page=1");
  });

  it("404 → 'No encontramos el repositorio'", async () => {
    mockFetch(jsonResponse(404, { message: "Not Found" }));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 404, message: expect.stringContaining("No encontramos") });
  });

  it("cuota agotada → 503 con la hora en que se renueva", async () => {
    const reset = Math.floor(Date.now() / 1000) + 3600;
    mockFetch(jsonResponse(403, {}, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(reset) }));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 503, message: expect.stringMatching(/Se renueva a las \d{2}:\d{2}/) });
  });

  it("límite secundario (sin cuota agotada) → pide esperar unos segundos", async () => {
    mockFetch(jsonResponse(429, {}, { "x-ratelimit-remaining": "100" }));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 503, message: expect.stringContaining("demasiadas consultas") });
  });

  it("GitHub caído (5xx) → 502", async () => {
    mockFetch(jsonResponse(500, {}));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 502 });
  });

  it("timeout → 504", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(Object.assign(new Error("timeout"), { name: "TimeoutError" }))));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 504 });
  });

  it("sin conexión → 502 'No se pudo conectar con GitHub'", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed"))));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 502, message: "No se pudo conectar con GitHub." });
  });

  it("respuesta con formato inesperado → 502", async () => {
    mockFetch(jsonResponse(200, { name: 123 }));
    await expect(githubGet("/repos/x/y", schema)).rejects.toMatchObject({ statusCode: 502, message: expect.stringContaining("formato inesperado") });
  });
});
