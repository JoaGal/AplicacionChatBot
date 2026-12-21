"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import type { RecentRepo } from "@/types/repo";

interface RepoListProps {
  repos: RecentRepo[];
  activeHref?: string;
  onNavigate?: () => void;
}

export function RepoList({ repos, activeHref, onNavigate }: RepoListProps) {
  if (repos.length === 0) {
    return <p className="px-2 text-[13px] text-muted">Todavía no analizaste ningún repositorio.</p>;
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {repos.map((repo) => {
        const href = `/repos/${repo.fullName}`;
        const active = href === activeHref;
        return (
          <li key={repo.fullName}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn("flex flex-col rounded-lg px-2.5 py-2 hover:bg-bubble", active && "bg-active hover:bg-active")}
            >
              <span className={cn("font-mono text-[13px]", active && "font-medium")}>{repo.fullName}</span>
              <span className="text-xs text-muted">
                {repo.classifiedCount} issues clasificados · {repo.lastAnalyzed}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Lee la URL para marcar el repo activo. Va dentro de <Suspense> (requisito de Next con cacheComponents)
export function ActiveRepoList(props: Omit<RepoListProps, "activeHref">) {
  const pathname = usePathname();
  return <RepoList {...props} activeHref={decodeURIComponent(pathname)} />;
}
