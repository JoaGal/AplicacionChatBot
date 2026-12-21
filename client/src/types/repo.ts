export interface RepoRef {
  owner: string;
  repo: string;
}

export interface RepoSummary {
  fullName: string;
  description: string;
  url: string;
  stars: number;
  openIssues: number;
  openPullRequests: number;
  /** Texto relativo ya formateado, ej: "hace 3 h" */
  lastPush: string;
  isPrivate: boolean;
}

export interface RecentRepo {
  fullName: string;
  classifiedCount: number;
  lastAnalyzed: string;
}

export interface ApiQuota {
  remaining: number;
  limit: number;
}
