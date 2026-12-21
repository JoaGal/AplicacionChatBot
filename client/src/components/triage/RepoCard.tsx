import { Card } from "@/components/ui/Card";
import { formatCompact, formatNumber } from "@/utils/format";
import type { RepoSummary } from "@/types/repo";

export function RepoCard({ repo }: { repo: RepoSummary }) {
  const stats = [
    { label: "Estrellas", value: formatCompact(repo.stars) },
    { label: "Issues abiertos", value: formatNumber(repo.openIssues) },
    { label: "PRs abiertos", value: formatNumber(repo.openPullRequests) },
    { label: "Último push", value: repo.lastPush },
  ];

  return (
    <Card className="flex flex-col gap-3.5 px-4 py-4 md:px-5">
      <div>
        <p className="font-mono font-medium">{repo.fullName}</p>
        <p className="text-[13px] text-muted">{repo.description}</p>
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
