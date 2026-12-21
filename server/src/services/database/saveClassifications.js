import db from "../../config/database.js";

/**
 * Guarda (o actualiza) la clasificación de cada issue. Recibe el resultado ya validado con Zod.
 *
 * @param {string} repoFullName
 * @param {string} model  modelo de OpenAI que clasificó
 * @param {Array<{ issue: { number, title, url, updatedAt }, type, priority, area, reason, confidence, suggestedLabels }>} items
 */
export async function saveClassifications(repoFullName, model, items) {
  for (const { issue, ...c } of items) {
    await db.query(
      `INSERT INTO issue_classifications
         (repo_full_name, issue_number, issue_updated_at, title, url, type, priority, area, reason, confidence, suggested_labels, model)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (repo_full_name, issue_number) DO UPDATE SET
         issue_updated_at = EXCLUDED.issue_updated_at,
         title = EXCLUDED.title,
         type = EXCLUDED.type,
         priority = EXCLUDED.priority,
         area = EXCLUDED.area,
         reason = EXCLUDED.reason,
         confidence = EXCLUDED.confidence,
         suggested_labels = EXCLUDED.suggested_labels,
         model = EXCLUDED.model,
         created_at = now()`,
      [repoFullName, issue.number, issue.updatedAt, issue.title, issue.url, c.type, c.priority, c.area, c.reason, c.confidence, c.suggestedLabels, model],
    );
  }
}
