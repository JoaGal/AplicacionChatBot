"use client";

import { useState } from "react";
import type { GithubIssue, GithubList, GithubPullRequest, RateLimit } from "@/types/repo";
import { apiFetch, ApiError } from "@/utils/apiFetch";

/** Pedidos al server sobre repositorios de GitHub */
export const useRepo = () => {
  const [quota, setQuota] = useState<RateLimit["core"] | null>(null);
  const [githubList, setGithubList] = useState<GithubList | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<ApiError | null>(null);

  // Get Rate Limit (cuántas consultas a GitHub quedan)
  const getRateLimit = async () => {
    try {
      const data = await apiFetch<RateLimit>("/github/rate-limit");
      setQuota(data.core);
    } catch (error) {
      console.error("Error fetching rate limit:", error);
    }
  };

  // Get Issues (últimos 30 issues abiertos, directo de GitHub: sin IA y sin guardar)
  const getIssues = async (owner: string, repo: string) => {
    setListLoading(true);
    setListError(null);
    try {
      const data = await apiFetch<{ items: GithubIssue[] }>(`/github/repos/${owner}/${repo}/issues?limit=30`);
      setGithubList({ kind: "issues", items: data.items });
    } catch (error) {
      console.error("Error fetching issues:", error);
      setListError(error as ApiError);
    } finally {
      setListLoading(false);
    }
  };

  // Get Pull Requests (últimos 30 PRs abiertos, directo de GitHub: sin IA y sin guardar)
  const getPullRequests = async (owner: string, repo: string) => {
    setListLoading(true);
    setListError(null);
    try {
      const data = await apiFetch<{ items: GithubPullRequest[] }>(`/github/repos/${owner}/${repo}/pulls?limit=30`);
      setGithubList({ kind: "pulls", items: data.items });
    } catch (error) {
      console.error("Error fetching pull requests:", error);
      setListError(error as ApiError);
    } finally {
      setListLoading(false);
    }
  };

  return {
    quota,
    githubList,
    listLoading,
    listError,
    getRateLimit,
    getIssues,
    getPullRequests,
  };
};
