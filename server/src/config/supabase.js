import { createClient } from "@supabase/supabase-js";
import env from "./env.js";
import AppError from "../utils/AppError.js";

// Cliente con la service_role key: solo existe en el server, nunca llega al navegador
const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/**
 * Supabase no lanza errores: devuelve { data, error }.
 * Esta función lanza un AppError si hubo error, así el errorHandler responde 500.
 */
export function unwrap({ data, error }, action) {
  if (error) throw new AppError(`Error de base de datos al ${action}`, 500, { cause: error });
  return data;
}

export default supabase;
