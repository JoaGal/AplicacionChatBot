import logger from "../../config/logger.js";
import { repoSchema, searchCountSchema } from "../../schemas/github.js";
import { githubGet, repoPath, toRepoError } from "./githubClient.js";

/** Datos del repositorio, con issues y PRs abiertos contados por separado */
export async function fetchRepo(owner, repo) {
  const fullName = `${owner}/${repo}`;

  // GitHub suma issues + PRs en `open_issues_count`: los PRs se cuentan aparte con la búsqueda.
  // Si la búsqueda falla (tiene su propio límite), el repo se devuelve igual.
  const [repoResult, prResult] = await Promise.allSettled([
    githubGet(repoPath(owner, repo), { schema: repoSchema }),
    githubGet("/search/issues", { schema: searchCountSchema, query: { q: `repo:${fullName} is:pr is:open`, per_page: 1 } }),
  ]);

  if (repoResult.status === "rejected") throw toRepoError(repoResult.reason, fullName);
  if (prResult.status === "rejected") logger.warn({ reason: prResult.reason?.message }, "No se pudo contar los PRs abiertos");

  const data = repoResult.value;
  const openPullRequests = prResult.status === "fulfilled" ? prResult.value.total_count : null;

  return {
    fullName: data.full_name,
    description: data.description ?? "",
    url: data.html_url,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: openPullRequests !== null ? Math.max(0, data.open_issues_count - openPullRequests) : null,
    openPullRequests,
    language: data.language,
    isPrivate: data.private,
    isArchived: data.archived,
    pushedAt: data.pushed_at,
  };
}
