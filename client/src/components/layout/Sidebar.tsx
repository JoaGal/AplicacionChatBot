import { Suspense } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { formatNumber } from "@/utils/format";
import { apiQuota, recentRepos } from "@/data/mock";
import { ActiveRepoList, RepoList } from "./RepoList";

interface SidebarProps {
  /** Solo en el menú móvil: muestra el botón de cerrar y cierra al navegar */
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const quotaPercent = Math.round((apiQuota.remaining / apiQuota.limit) * 100);

  return (
    <nav aria-label="Navegación principal" className="flex w-full flex-col gap-6 overflow-y-auto px-4 py-4">
      <div className="flex h-10 items-center justify-between pl-1.5">
        <Logo onClick={onClose} />
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar menú">
            <X className="size-5" />
          </Button>
        )}
      </div>

      <Link href="/" onClick={onClose} className={buttonStyles({ variant: "secondary", className: "w-full" })}>
        <Plus className="size-4" />
        Nuevo análisis
      </Link>

      <div className="flex flex-col gap-1">
        <SectionLabel className="px-2 pb-1.5">Repositorios</SectionLabel>
        <Suspense fallback={<RepoList repos={recentRepos} onNavigate={onClose} />}>
          <ActiveRepoList repos={recentRepos} onNavigate={onClose} />
        </Suspense>
      </div>

      <div className="mt-auto flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-3">
        <span className="text-xs text-muted">Cuota de GitHub API</span>
        <div className="h-1.5 rounded-full bg-line-2">
          <div className="h-full rounded-full bg-ok" style={{ width: `${quotaPercent}%` }} />
        </div>
        <span className="font-mono text-xs">
          {formatNumber(apiQuota.remaining)} / {formatNumber(apiQuota.limit)} restantes
        </span>
      </div>
    </nav>
  );
}
