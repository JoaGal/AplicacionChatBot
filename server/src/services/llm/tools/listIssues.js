import { fetchIssues } from "../../github/fetchIssues.js";
import { listArgsSchema } from "../../../schemas/llmTools.js";

// Para no gastar tokens: solo el comienzo de cada descripción
const PREVIEW_LENGTH = 300;

export default {
  name: "list_issues",
  description: "Lista los issues más recientes del repositorio (sin pull requests), con título, etiquetas, autor y el comienzo de la descripción.",
  args: listArgsSchema,
  run: async ({ owner, repo }, args) => {
    const issues = await fetchIssues(owner, repo, args);
    return {
      data: issues.map(({ bodyTruncated, ...issue }) => ({ ...issue, body: issue.body.slice(0, PREVIEW_LENGTH) })), // eslint-disable-line no-unused-vars
      summary: `${issues.length} issues`,
      source: { label: "Issues", url: `https://github.com/${owner}/${repo}/issues` },
    };
  },
};
