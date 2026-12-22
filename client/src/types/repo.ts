export interface RepoRef {
  owner: string;
  repo: string;
}

// Respuestas de nuestro server (ver server/src/services/github)

export interface RepoSummary {
  fullName: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  /** null si no se pudieron contar por separado de los PRs */
  openIssues: number | null;
  openPullRequests: number | null;
  language: string | null;
  isPrivate: boolean;
  isArchived: boolean;
  pushedAt: string | null;
}

export interface GithubIssue {
  number: number;
  title: string;
  body: string;
  bodyTruncated: boolean;
  url: string;
  state: "open" | "closed";
  labels: string[];
  author: string | null;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

export interface Quota {
  limit: number;
  remaining: number;
  resetAt: string;
}

export interface RateLimit {
  authenticated: boolean;
  core: Quota;
  search: Quota;
}

export interface Conversation {
  id: string;
  repo: string;
  updatedAt: string;
}
