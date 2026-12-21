import db from "../../config/database.js";

/** Devuelve la conversación de este navegador para el repo, o la crea. Actualiza `updated_at`. */
export async function getOrCreateConversation(clientId, repoFullName) {
  const { rows } = await db.query(
    `INSERT INTO conversations (client_id, repo_full_name)
     VALUES ($1, $2)
     ON CONFLICT (client_id, repo_full_name) DO UPDATE SET updated_at = now()
     RETURNING id, repo_full_name, created_at, updated_at`,
    [clientId, repoFullName],
  );

  const c = rows[0];
  return { id: c.id, repo: c.repo_full_name, createdAt: c.created_at, updatedAt: c.updated_at };
}
