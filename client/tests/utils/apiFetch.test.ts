import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError } from "@/utils/apiFetch";

// localStorage del navegador, en memoria (los tests corren en Node)
function fakeLocalStorage() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const jsonResponse = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

beforeEach(() => vi.stubGlobal("localStorage", fakeLocalStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("apiFetch", () => {
  it("devuelve los datos cuando el server responde bien", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(200, { ok: true })));
    await expect(apiFetch("/health")).resolves.toEqual({ ok: true });
  });

  it("manda siempre el mismo X-Client-Id (un UUID guardado en el navegador)", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, {}));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/a");
    await apiFetch("/b");

    const ids = fetchMock.mock.calls.map((call) => (call as unknown as [string, RequestInit])[1].headers as Record<string, string>).map((h) => h["X-Client-Id"]);
    expect(ids[0]).toMatch(/^[0-9a-f-]{36}$/);
    expect(ids[1]).toBe(ids[0]);
  });

  it("error de la API → ApiError con el mensaje, el código y el requestId del server", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(404, { error: "No encontramos el repositorio.", requestId: "abc" })));

    const error = await apiFetch("/github/repos/x/y").catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: "No encontramos el repositorio.", status: 404, requestId: "abc" });
  });

  it("server apagado → 'No se pudo conectar con el servidor'", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    await expect(apiFetch("/health")).rejects.toMatchObject({ message: expect.stringContaining("No se pudo conectar con el servidor"), status: 0 });
  });

  it("respuesta de error que no es JSON → 'Error inesperado'", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>502</html>", { status: 502 })));
    await expect(apiFetch("/health")).rejects.toMatchObject({ message: "Error inesperado.", status: 502 });
  });
});
