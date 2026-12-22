import db from "../../config/database.js";

/** Conversaciones de este navegador para la barra lateral. Orden fijo: la última creada primero (abrir una no la mueve) */
export async function listConversations(clientId) {
  const { rows } = await db.query(
    `SELECT id, repo_full_name, updated_at
     FROM conversations
     WHERE client_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [clientId],
  );

  return rows.map((c) => ({ id: c.id, repo: c.repo_full_name, updatedAt: c.updated_at }));
}
