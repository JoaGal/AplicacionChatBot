import { issueListSchema } from "../../schemas/github.js";
import { githubGet, repoPath, toRepoError } from "./githubClient.js";

// El cuerpo de un issue puede ser enorme; se recorta para no gastar tokens del LLM
const MAX_BODY_LENGTH = 2000;

const labelName = (label) => (typeof label === "string" ? label : label.name);

/** Issues del repositorio, sin pull requests */
export async function fetchIssues(owner, repo, { state = "open", limit = 10 } = {}) {
  try {
    // Se piden de más porque este endpoint de GitHub mezcla issues con PRs, y después se filtran
    const items = await githubGet(`${repoPath(owner, repo)}/issues`, {
      schema: issueListSchema,
      query: { state, per_page: Math.min(100, limit * 2), sort: "created", direction: "desc" },
    });

    return items
      .filter((item) => !item.pull_request)
      .slice(0, limit)
      .map((issue) => {
        const body = issue.body ?? "";
        return {
          number: issue.number,
          title: issue.title,
          body: body.length > MAX_BODY_LENGTH ? `${body.slice(0, MAX_BODY_LENGTH)}…` : body,
          bodyTruncated: body.length > MAX_BODY_LENGTH,
          url: issue.html_url,
          state: issue.state,
          labels: issue.labels.map(labelName),
          author: issue.user?.login ?? null,
          comments: issue.comments,
          createdAt: issue.created_at,
          updatedAt: issue.updated_at,
        };
      });
  } catch (err) {
    throw toRepoError(err, `${owner}/${repo}`);
  }
}
