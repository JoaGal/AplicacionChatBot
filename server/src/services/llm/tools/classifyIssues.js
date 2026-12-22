import { fetchIssues } from "../../github/fetchIssues.js";
import { classifyArgsSchema } from "../../../schemas/llmTools.js";
import { classifyIssues } from "../classifyIssues.js";

export default {
  name: "classify_issues",
  description:
    "Clasifica los issues abiertos más recientes por tipo (bug, feature, docs, question), prioridad y área, con el motivo. Usala cuando pidan clasificar, priorizar o saber qué atender primero. El usuario ve el resultado en una tabla: vos resumilo en pocas líneas.",
  args: classifyArgsSchema,
  run: async ({ owner, repo }, { limit }) => {
    const issues = await fetchIssues(owner, repo, { state: "open", limit });
    const result = await classifyIssues(`${owner}/${repo}`.toLowerCase(), issues);

    return {
      // A la IA le alcanza con lo esencial: el detalle lo ve el usuario en la tabla
      data: result.issues.map(({ number, title, type, priority, area, reason }) => ({ number, title, type, priority, area, reason })),
      summary: `${result.issues.length} issues${result.cachedCount > 0 ? ` · ${result.cachedCount} desde la caché` : ""}`,
      source: { label: "Issues", url: `https://github.com/${owner}/${repo}/issues` },
      tokens: result.tokens,
      // Tabla que se guarda en el mensaje y se muestra en el chat
      block: {
        kind: "triage",
        source: result.model ? `Clasificado por ${result.model}` : "Clasificación guardada: los issues no cambiaron",
        result: { summary: "", issues: result.issues, highlightedIssue: result.highlightedIssue },
      },
    };
  },
};
