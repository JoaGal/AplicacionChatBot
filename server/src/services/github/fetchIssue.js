import { issueSchema } from "../../schemas/github.js";
import AppError from "../../utils/AppError.js";
import { githubGet, repoPath } from "./githubClient.js";
import { toIssue } from "./fetchIssues.js";

/** Un issue por número, con su descripción */
export async function fetchIssue(owner, repo, number) {
  let issue;
  try {
    issue = await githubGet(`${repoPath(owner, repo)}/issues/${number}`, issueSchema);
  } catch (err) {
    // El 404 genérico dice "no encontramos el repositorio": acá el que no existe es el issue
    if (err.statusCode === 404) throw new AppError(`No existe el issue #${number} en este repositorio.`, 404);
    throw err;
  }

  // GitHub devuelve también los PRs por este endpoint: se avisa para que se use la herramienta de PRs
  if (issue.pull_request) throw new AppError(`El #${number} es un pull request, no un issue.`, 400);

  return toIssue(issue);
}
