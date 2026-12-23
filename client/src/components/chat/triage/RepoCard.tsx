"use client";

import { useState } from "react";
import { CircleDot, GitPullRequest, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { RepoSummary } from "@/types/repo";
import { useRepo } from "@/hooks/useRepo";
import { cn } from "@/utils/cn";
import { formatCompact, formatNumber, formatRelative } from "@/utils/format";
import { GithubList } from "./GithubList";

// null = GitHub no permitió contarlos por separado (ver server/src/services/github/fetchRepo.js)
const orDash = (value: number | null) => (value === null ? "—" : formatNumber(value));

export function RepoCard({ repo }: { repo: RepoSummary }) {
  const [owner, name] = repo.fullName.split("/");
  const { githubList, listLoading, listError, getIssues, getPullRequests } = useRepo();
  // Qué lista se pidió por última vez (se muestra solo esa)
  const [selected, setSelected] = useState<"issues" | "pulls" | null>(null);

  const showList = (kind: "issues" | "pulls") => {
    setSelected(kind);
    if (kind === "issues") getIssues(owner, name);
    else getPullRequests(owner, name);
  };
  const pressed = (kind: "issues" | "pulls") => cn(selected === kind && "border-accent bg-active");

  const stats = [
    { label: "Estrellas", value: formatCompact(repo.stars) },
    { label: "Issues abiertos", value: orDash(repo.openIssues) },
    { label: "PRs abiertos", value: orDash(repo.openPullRequests) },
    { label: "Último push", value: repo.pushedAt ? formatRelative(repo.pushedAt) : "—" },
  ];

  return (
    <Card className="flex flex-col gap-3.5 px-4 py-4 md:px-5">
      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-mono font-medium hover:underline">
            {repo.fullName}
          </a>
          {repo.language && <span className="text-xs text-muted">· {repo.language}</span>}
          {repo.isArchived && <span className="rounded-md border border-line px-1.5 text-xs text-muted">Archivado</span>}
        </div>
        {repo.description && <p className="text-[13px] text-muted">{repo.description}</p>}
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3 border-t border-line pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => showList("issues")} disabled={listLoading} aria-pressed={selected === "issues"} className={pressed("issues")}>
            <CircleDot className="size-3.5" />
            Últimos issues
          </Button>
          <Button size="sm" onClick={() => showList("pulls")} disabled={listLoading} aria-pressed={selected === "pulls"} className={pressed("pulls")}>
            <GitPullRequest className="size-3.5" />
            Últimos PRs
          </Button>
          <span className="text-xs text-muted">Directo de GitHub, sin IA</span>
        </div>

        {listLoading && (
          <p className="flex items-center gap-2 text-[13px] text-muted" aria-live="polite">
            <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            Trayendo de GitHub…
          </p>
        )}
        {!listLoading && listError && selected && (
          <div className="flex flex-wrap items-center gap-2 text-[13px]" role="alert">
            <span className="text-muted">{listError.message}</span>
            <Button size="sm" variant="ghost" onClick={() => showList(selected)}>
              Reintentar
            </Button>
          </div>
        )}
        {!listLoading && !listError && githubList?.kind === selected && <GithubList list={githubList} repoUrl={repo.url} />}
      </div>
    </Card>
  );
}
