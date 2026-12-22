import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Valores falsos: los tests nunca llaman a GitHub, OpenAI ni Supabase de verdad.
    // Al estar definidas acá, dotenv no las pisa con las de server/.env
    env: {
      NODE_ENV: "test",
      LOG_LEVEL: "silent",
      OPENAI_API_KEY: "sk-test",
      DATABASE_URL: "postgres://test:test@localhost:5432/test",
      GITHUB_API_URL: "https://api.github.test",
      GITHUB_TOKEN: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
    },
  },
});
