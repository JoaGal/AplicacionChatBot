import db from "../../config/database.js";

/** Guarda un mensaje. `content` son los bloques del mensaje (texto, tabla de issues, etc.) */
export async function saveMessage(conversationId, role, content) {
  const { rows } = await db.query(
    `INSERT INTO messages (conversation_id, role, content)
     VALUES ($1, $2, $3)
     RETURNING id, role, content, created_at`,
    [conversationId, role, JSON.stringify(content)],
  );

  const m = rows[0];
  return { id: m.id, role: m.role, content: m.content, createdAt: m.created_at };
}
