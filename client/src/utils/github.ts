import type { RepoRef } from "@/types/repo";

// Mismas reglas que GitHub: owner hasta 39 caracteres, repo hasta 100
const REPO_PATTERN = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/;

/**
 * Acepta "owner/repo" o la URL del repo en GitHub (con o sin https, .git o barra final).
 * Las páginas internas (/issues, /pull/123, /tree/main...) no se aceptan.
 * Devuelve null si el formato no es válido.
 */
export function parseRepo(input: string): RepoRef | null {
  const cleaned = input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");

  const match = cleaned.match(REPO_PATTERN);
  if (!match) return null;

  return { owner: match[1], repo: match[2] };
}

export const repoPath = ({ owner, repo }: RepoRef) => `/repos/${owner}/${repo}`;
