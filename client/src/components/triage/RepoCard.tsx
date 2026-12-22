import { Card } from "@/components/ui/Card";
import type { RepoSummary } from "@/types/repo";
import { formatCompact, formatNumber, formatRelative } from "@/utils/format";

// null = GitHub no permitió contarlos por separado (ver server/src/services/github/fetchRepo.js)
const orDash = (value: number | null) => (value === null ? "—" : formatNumber(value));

export function RepoCard({ repo }: { repo: RepoSummary }) {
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
    </Card>
  );
}
