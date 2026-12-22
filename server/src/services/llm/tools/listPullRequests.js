import { fetchPullRequests } from "../../github/fetchPullRequests.js";
import { listArgsSchema } from "../../../schemas/llmTools.js";

export default {
  name: "list_pull_requests",
  description: "Lista los pull requests más recientes del repositorio, con estado (open, closed, merged), si es borrador, autor y fechas.",
  args: listArgsSchema,
  run: async ({ owner, repo }, args) => {
    const pulls = await fetchPullRequests(owner, repo, args);
    return {
      data: pulls,
      summary: `${pulls.length} pull requests`,
      source: { label: "Pull requests", url: `https://github.com/${owner}/${repo}/pulls` },
    };
  },
};
