import { describe, it, expect, vi } from "vitest";

// Redis "configurado" y Upstash simulado: cada test define qué responde limit()
let limitResponse;
vi.mock("../../src/config/redis.js", () => ({ default: {} }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow() {}
    limit() {
      return limitResponse();
    }
  },
}));

const { chatLimiter } = await import("../../src/middleware/handleRateLimit.js");

const run = async () => {
  const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() };
  const next = vi.fn();
  await chatLimiter({ ip: "1.2.3.4" }, res, next);
  return { res, next };
};

describe("handleRateLimit", () => {
  it("deja pasar si está dentro del límite", async () => {
    limitResponse = async () => ({ success: true, remaining: 9, reset: Date.now() + 60_000 });
    const { next } = await run();
    expect(next).toHaveBeenCalledWith();
  });

  it("responde 429 si se pasó del límite", async () => {
    limitResponse = async () => ({ success: false, remaining: 0, reset: Date.now() + 30_000 });
    const { res, next } = await run();
    expect(res.status).toHaveBeenCalledWith(429);
    expect(next).not.toHaveBeenCalled();
  });

  it("responde 503 si Redis falla", async () => {
    limitResponse = async () => {
      throw new Error("Redis caído");
    };
    const { next } = await run();
    expect(next.mock.calls[0][0].statusCode).toBe(503);
  });

  it("responde 503 si Redis tarda (Upstash devuelve reason timeout)", async () => {
    limitResponse = async () => ({ success: true, reason: "timeout", remaining: 0, reset: 0 });
    const { next } = await run();
    expect(next.mock.calls[0][0].statusCode).toBe(503);
  });
});
