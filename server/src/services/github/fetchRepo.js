import logger from "../../config/logger.js";
import { repoSchema, searchCountSchema } from "../../schemas/github.js";
import { githubGet, repoPath } from "./githubClient.js";

/** Datos del repositorio, con issues y PRs abiertos contados por separado */
export async function fetchRepo(owner, repo) {
  // Primero el repo: si cambió de nombre (facebook/react → react/react), GitHub redirige y devuelve el nombre real
  const data = await githubGet(repoPath(owner, repo), repoSchema);

  // GitHub suma issues + PRs en `open_issues_count`: los PRs se cuentan aparte con la búsqueda,
  // usando el nombre real (la búsqueda no sigue los cambios de nombre). Si falla, el repo se devuelve igual.
  let openPullRequests = null;
  try {
    const result = await githubGet("/search/issues", searchCountSchema, { q: `repo:${data.full_name} is:pr is:open`, per_page: 1 });
    openPullRequests = result.total_count;
  } catch (err) {
    logger.warn({ reason: err?.message }, "No se pudo contar los PRs abiertos");
  }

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
