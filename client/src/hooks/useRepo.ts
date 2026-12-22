"use client";

import { useState } from "react";
import type { RateLimit, RepoSummary } from "@/types/repo";
import { apiFetch, ApiError } from "@/utils/apiFetch";

/** Pedidos al server sobre repositorios de GitHub */
export const useRepo = () => {
  const [repoData, setRepoData] = useState<RepoSummary | null>(null);
  const [repoError, setRepoError] = useState<ApiError | null>(null);
  const [quota, setQuota] = useState<RateLimit["core"] | null>(null);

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

  const repoLoading = !repoData && !repoError;

  return { repoData, repoError, repoLoading, quota, getRepo, getRateLimit };
};
