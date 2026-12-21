import env from "../../config/env.js";
import { rateLimitSchema } from "../../schemas/github.js";
import { githubGet } from "./githubClient.js";

const toQuota = (r) => ({ limit: r.limit, remaining: r.remaining, resetAt: new Date(r.reset * 1000).toISOString() });

/** Cuántas consultas a GitHub quedan. Consultar /rate_limit no gasta cuota */
export async function fetchRateLimit() {
  const { resources } = await githubGet("/rate_limit", { schema: rateLimitSchema });
  return { authenticated: Boolean(env.GITHUB_TOKEN), core: toQuota(resources.core), search: toQuota(resources.search) };
}
