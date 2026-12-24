import { z } from "zod";

// ---------- Requests a nuestra API ----------

// Mismas reglas que GitHub: owner hasta 39 caracteres, repo hasta 100
export const repoParamsSchema = z.object({
  owner: z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, "Owner inválido"),
  repo: z.string().regex(/^[A-Za-z0-9._-]{1,100}$/, "Repositorio inválido"),
});

export const listQuerySchema = z.object({
  state: z.enum(["open", "closed", "all"]).default("open"),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

// ---------- Respuestas de la API de GitHub ----------
// Zod descarta los campos que no se declaran: solo queda lo que usamos.

const userSchema = z.object({ login: z.string() }).nullable();

export const repoSchema = z.object({
  full_name: z.string(),
  description: z.string().nullable(),
  html_url: z.url(),
  stargazers_count: z.number().int(),
  forks_count: z.number().int(),
  // Ojo: GitHub cuenta issues + pull requests en este número
  open_issues_count: z.number().int(),
  language: z.string().nullable(),
  private: z.boolean(),
  archived: z.boolean(),
  pushed_at: z.string().nullable(),
});

const labelSchema = z.union([z.string(), z.object({ name: z.string() })]);

export const issueSchema = z.object({
  number: z.number().int(),
  title: z.string(),
  body: z.string().nullable().optional(),
  html_url: z.url(),
  state: z.enum(["open", "closed"]),
  labels: z.array(labelSchema),
  user: userSchema,
  comments: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
  // El endpoint de issues también devuelve PRs: traen este campo
  pull_request: z.unknown().optional(),
});

export const issueListSchema = z.array(issueSchema);

// Respuesta de la búsqueda de GitHub (/search/issues): el total real y los resultados
export const issueSearchSchema = z.object({ total_count: z.number().int(), items: issueListSchema });

export const pullRequestSchema = z.object({
  number: z.number().int(),
  title: z.string(),
  html_url: z.url(),
  state: z.enum(["open", "closed"]),
  draft: z.boolean().optional(),
  user: userSchema,
  created_at: z.string(),
  updated_at: z.string(),
  merged_at: z.string().nullable(),
});

export const pullRequestListSchema = z.array(pullRequestSchema);

export const searchCountSchema = z.object({ total_count: z.number().int() });

const rateSchema = z.object({
  limit: z.number().int(),
  remaining: z.number().int(),
  reset: z.number().int(), // segundos epoch
});

export const rateLimitSchema = z.object({
  resources: z.object({ core: rateSchema, search: rateSchema }),
});
