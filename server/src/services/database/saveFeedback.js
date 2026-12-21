import db from "../../config/database.js";
import AppError from "../../utils/AppError.js";

/** Guarda 👍/👎 de este navegador sobre una respuesta del asistente. `null` quita el voto. */
export async function saveFeedback(clientId, messageId, value) {
  // El mensaje tiene que existir, ser del asistente y de una conversación de este navegador
  const { rows } = await db.query(
    `SELECT m.role
     FROM messages m
     JOIN conversations c ON c.id = m.conversation_id
     WHERE m.id = $1 AND c.client_id = $2`,
    [messageId, clientId],
  );
  if (rows.length === 0) throw new AppError("Mensaje no encontrado", 404);
  if (rows[0].role !== "assistant") throw new AppError("Solo se pueden valorar las respuestas del asistente", 400);

  if (value === null) {
    await db.query(`DELETE FROM feedback WHERE message_id = $1 AND client_id = $2`, [messageId, clientId]);
  } else {
    await db.query(
      `INSERT INTO feedback (message_id, client_id, value)
       VALUES ($1, $2, $3)
       ON CONFLICT (message_id, client_id) DO UPDATE SET value = EXCLUDED.value`,
      [messageId, clientId, value],
    );
  }

  return { messageId, value };
}
