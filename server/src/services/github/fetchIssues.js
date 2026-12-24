import { issueSearchSchema } from "../../schemas/github.js";
import { githubGet } from "./githubClient.js";

// El cuerpo de un issue puede ser enorme; se recorta para no gastar tokens del LLM
const MAX_BODY_LENGTH = 2000;

const labelName = (label) => (typeof label === "string" ? label : label.name);

/**
 * Issues del repositorio (sin PRs), los más recientes primero.
 * Usa la búsqueda con `is:issue`: el endpoint /issues mezcla issues y PRs, y en repos con muchos PRs
 * (como vercel/next.js) los más recientes eran casi todos PRs y, al filtrarlos, no quedaba ningún issue.
 */
export async function fetchIssues(owner, repo, { state = "open", limit = 10 } = {}) {
  const q = [`repo:${owner}/${repo}`, "is:issue", state !== "all" && `is:${state}`].filter(Boolean).join(" ");
  const data = await githubGet("/search/issues", issueSearchSchema, { q, per_page: limit, sort: "created", order: "desc" });
  return data.items.map(toIssue);
}

/** Formato propio de un issue (lo usa también fetchIssue) */
export function toIssue(issue) {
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
}
