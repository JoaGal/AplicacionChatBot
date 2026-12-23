import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    CLIENT_URL: z.url().default("http://localhost:3000"),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),

    // OpenAI: la clave es obligatoria (el chat no funciona sin ella)
    OPENAI_API_KEY: z.string({ error: "Falta OPENAI_API_KEY en server/.env" }).startsWith("sk-", "OPENAI_API_KEY tiene que empezar con sk-"),
    OPENAI_MODEL: z.string().default("gpt-4o-mini"),

    // Base de datos (Postgres de Supabase). Usar la URL del "Transaction pooler" (puerto 6543)
    DATABASE_URL: z.string().startsWith("postgres", "DATABASE_URL tiene que empezar con postgresql://"),
    // Certificado de Supabase: verifica que del otro lado esté realmente Supabase.
    // Si se cargó en una sola línea con \n escritos, se convierten en saltos de línea reales
    DATABASE_CA_CERT: z.string().optional().transform((cert) => cert?.replace(/\\n/g, "\n")),

    // Sin token GitHub permite 60 requests por hora; con token, 5.000
    GITHUB_TOKEN: z.string().optional(),
    GITHUB_API_URL: z.url().default("https://api.github.com"),

    UPSTASH_REDIS_REST_URL: z.url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  })
  .refine((e) => Boolean(e.UPSTASH_REDIS_REST_URL) === Boolean(e.UPSTASH_REDIS_REST_TOKEN), {
    message: "UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN van juntas",
    path: ["UPSTASH_REDIS_REST_TOKEN"],
  });

// Una variable vacía en .env (ej: `UPSTASH_REDIS_REST_URL=`) cuenta como no definida
const rawEnv = Object.fromEntries(
  Object.entries(process.env).map(([key, value]) => [key, value === "" ? undefined : value]),
);

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  // El logger depende de env, por eso acá se usa console
  console.error("Variables de entorno inválidas:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

const env = parsed.data;

export default env;
