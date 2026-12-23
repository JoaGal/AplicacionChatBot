"use client";

import { useState } from "react";
import type { GithubIssue, GithubList, GithubPullRequest, RateLimit, RepoSummary } from "@/types/repo";
import { apiFetch, ApiError } from "@/utils/apiFetch";

/** Pedidos al server sobre repositorios de GitHub */
export const useRepo = () => {
  const [repoData, setRepoData] = useState<RepoSummary | null>(null);
  const [repoError, setRepoError] = useState<ApiError | null>(null);
  const [quota, setQuota] = useState<RateLimit["core"] | null>(null);
  const [githubList, setGithubList] = useState<GithubList | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<ApiError | null>(null);

  // Get Repo (datos del repositorio: estrellas, issues, PRs)
  const getRepo = async (owner: string, repo: string) => {
    setRepoError(null);
    try {
      const data = await apiFetch<RepoSummary>(`/github/repos/${owner}/${repo}`);
      setRepoData(data);
    } catch (error) {
      console.error("Error fetching repo:", error);
      setRepoError(error as ApiError); // apiFetch siempre lanza ApiError con el mensaje para mostrar
    }
  };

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

  const repoLoading = !repoData && !repoError;

  return {
    repoData,
    repoError,
    repoLoading,
    quota,
    githubList,
    listLoading,
    listError,
    getRepo,
    getRateLimit,
    getIssues,
    getPullRequests,
  };
};
