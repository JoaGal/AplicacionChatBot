import { afterEach, describe, expect, it, vi } from "vitest";
import { formatMs, formatNumber, formatRelative } from "@/utils/format";

describe("formatNumber", () => {
  it("usa el punto de miles de Argentina", () => {
    expect(formatNumber(4812)).toBe("4812".replace(/(\d)(?=(\d{3})+$)/, "$1.")); // 4.812
  });
});

describe("formatMs", () => {
  it("muestra milisegundos por debajo de 1 segundo", () => {
    expect(formatMs(320)).toBe("320 ms");
  });

  it("muestra segundos con coma a partir de 1 segundo", () => {
    expect(formatMs(1830)).toBe("1,8 s");
  });
});

describe("formatRelative", () => {
  afterEach(() => vi.useRealTimers());

  const now = new Date("2026-12-22T12:00:00Z");

  it("dice 'recién' para menos de un minuto", () => {
    vi.useFakeTimers({ now });
    expect(formatRelative("2026-12-22T11:59:40Z")).toBe("recién");
  });

  it("usa la unidad más grande que corresponde", () => {
    vi.useFakeTimers({ now });
    expect(formatRelative("2026-12-22T09:00:00Z")).toBe("hace 3 horas");
    expect(formatRelative("2026-12-21T12:00:00Z")).toBe("ayer");
  });
});
