import { pullRequestListSchema } from "../../schemas/github.js";
import { githubGet, repoPath, toRepoError } from "./githubClient.js";

/** Pull requests del repositorio */
export async function fetchPullRequests(owner, repo, { state = "open", limit = 10 } = {}) {
  try {
    const items = await githubGet(`${repoPath(owner, repo)}/pulls`, {
      schema: pullRequestListSchema,
      query: { state, per_page: limit, sort: "created", direction: "desc" },
    });

    return items.map((pr) => ({
      number: pr.number,
      title: pr.title,
      url: pr.html_url,
      state: pr.merged_at ? "merged" : pr.state,
      isDraft: pr.draft ?? false,
      author: pr.user?.login ?? null,
      createdAt: pr.created_at,
      updatedAt: pr.updated_at,
    }));
  } catch (err) {
    throw toRepoError(err, `${owner}/${repo}`);
  }
}
