import { Redis } from "@upstash/redis";
import env from "./env.js";

// null cuando no está configurado: los consumidores deben tener un fallback
const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN })
    : null;

export default redis;
