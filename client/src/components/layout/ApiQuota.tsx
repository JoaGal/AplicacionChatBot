"use client";

import { useEffect } from "react";
import { useRepo } from "@/hooks/useRepo";
import { formatNumber } from "@/utils/format";

/** Cuota real de la API de GitHub. Se actualiza cada 30 segundos. */
export function ApiQuota() {
  const { quota, getRateLimit } = useRepo();

  useEffect(() => {
    getRateLimit();
    const timer = setInterval(getRateLimit, 30_000);
    return () => clearInterval(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!quota) return null; // hasta que responda el server (o si no responde) no se muestra

  const percent = Math.round((quota.remaining / quota.limit) * 100);

  return (
    <div className="mt-auto flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-3">
      <span className="text-xs text-muted">Cuota de GitHub API</span>
      <div className="h-1.5 rounded-full bg-line-2">
        <div className={percent < 10 ? "h-full rounded-full bg-error" : "h-full rounded-full bg-ok"} style={{ width: `${percent}%` }} />
      </div>
      <span className="font-mono text-xs">
        {formatNumber(quota.remaining)} / {formatNumber(quota.limit)} restantes
      </span>
    </div>
  );
}
