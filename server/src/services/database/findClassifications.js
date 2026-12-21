import db from "../../config/database.js";

/**
 * Caché de clasificaciones: separa los issues que ya fueron clasificados y no cambiaron
 * (mismo `updatedAt` en GitHub) de los que hay que mandar al LLM.
 *
 * @param {string} repoFullName
 * @param {{ number: number, updatedAt: string }[]} issues
 */
export async function findClassifications(repoFullName, issues) {
  if (issues.length === 0) return { cached: [], pending: [] };

  const { rows } = await db.query(
    `SELECT * FROM issue_classifications
     WHERE repo_full_name = $1 AND issue_number = ANY($2::int[])`,
    [repoFullName, issues.map((i) => i.number)],
  );

  const byNumber = new Map(rows.map((row) => [row.issue_number, row]));
  const cached = [];
  const pending = [];

  for (const issue of issues) {
    const row = byNumber.get(issue.number);
    const unchanged = row && row.issue_updated_at.getTime() === new Date(issue.updatedAt).getTime();
    if (unchanged) {
      cached.push({
        number: row.issue_number,
        title: row.title,
        url: row.url,
        type: row.type,
        priority: row.priority,
        area: row.area,
        reason: row.reason,
        confidence: Number(row.confidence), // pg devuelve los numeric como texto
        suggestedLabels: row.suggested_labels,
      });
    } else {
      pending.push(issue);
    }
  }

  return { cached, pending };
}
