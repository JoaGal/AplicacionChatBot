import db from "../../config/database.js";
import AppError from "../../utils/AppError.js";

/** Mensajes de una conversación con el feedback de este navegador. Solo si la conversación es suya. */
export async function listMessages(clientId, conversationId) {
  const conversation = await db.query(
    `SELECT id, repo_full_name FROM conversations WHERE id = $1 AND client_id = $2`,
    [conversationId, clientId],
  );
  if (conversation.rows.length === 0) throw new AppError("Conversación no encontrada", 404);

  const { rows } = await db.query(
    `SELECT m.id, m.role, m.content, m.created_at, f.value AS feedback
     FROM messages m
     LEFT JOIN feedback f ON f.message_id = m.id AND f.client_id = $2
     WHERE m.conversation_id = $1
     ORDER BY m.created_at`,
    [conversationId, clientId],
  );

  return {
    id: conversation.rows[0].id,
    repo: conversation.rows[0].repo_full_name,
    messages: rows.map((m) => ({ id: m.id, role: m.role, content: m.content, createdAt: m.created_at, feedback: m.feedback })),
  };
}
