import pg from "pg";
import env from "./env.js";

const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(env.DATABASE_URL);

// Pool de conexiones a Postgres (Supabase). Pocas conexiones: en Vercel cada instancia abre las suyas
const db = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 5,
  // Supabase exige SSL; una base local de desarrollo no
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

export default db;
