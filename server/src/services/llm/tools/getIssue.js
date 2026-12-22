import { fetchIssue } from "../../github/fetchIssue.js";
import { issueArgsSchema } from "../../../schemas/llmTools.js";

export default {
  name: "get_issue",
  description: "Trae un issue por su número, con la descripción completa. Usala cuando pregunten por un issue puntual.",
  args: issueArgsSchema,
  run: async ({ owner, repo }, { number }) => {
    const issue = await fetchIssue(owner, repo, number);
    return {
      data: issue,
      summary: `#${issue.number}`,
      source: { label: `Issue #${issue.number}`, url: issue.url },
    };
  },
};
