import type { ReactNode } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/utils/cn";
import { formatMs, formatNumber } from "@/utils/format";
import type { DebugInfo } from "@/types/chat";

function Row({ label, children, strong }: { label: string; children: ReactNode; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between font-semibold" : "flex justify-between"}>
      <span className={strong ? undefined : "text-muted"}>{label}</span>
      <span className="font-mono text-xs">{children}</span>
    </div>
  );
}

export function DebugPanel({ info }: { info: DebugInfo | null }) {
  if (!info) {
    return (
      <div className="flex flex-col gap-2 p-4.5 text-[13px]">
        <h2 className="text-sm font-semibold">Debug</h2>
        <p className="text-muted">Mandá un mensaje y acá vas a ver qué herramientas eligió la IA, cuántos tokens consumió y cuánto tardó cada paso.</p>
      </div>
    );
  }

  const totalTokens = info.tokens.input + info.tokens.output;
  const inputPercent = Math.round((info.tokens.input / totalTokens) * 100);

  return (
    <div className="flex min-h-full flex-col gap-6 p-4.5 text-[13px]">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Debug</h2>
        <span className="font-mono text-[11px] text-muted" title={info.requestId}>
          req {info.requestId.slice(0, 8)}
        </span>
      </div>

      <section className="flex flex-col gap-2.5">
        <SectionLabel>Decisión de la IA</SectionLabel>
        <Row label="Herramientas usadas">{info.toolCalls.length}</Row>
        <Row label="Vueltas con el modelo">{info.rounds}</Row>
        {info.toolCalls.length === 0 && (
          <p className="text-xs text-muted">No necesitó herramientas: respondió con los datos generales del repo.</p>
        )}
        {info.toolCalls.map((call, i) => (
          <div key={i} className="flex flex-col gap-1 rounded-lg border border-line-2 px-3 py-2.5">
            <div className="flex justify-between gap-2">
              <span className="font-mono text-xs font-medium">{call.name}</span>
              <span className={cn("shrink-0 text-xs font-medium", call.status === "ok" ? "text-ok" : "text-error")}>
                {call.status === "ok" ? "ok" : "error"} · {formatMs(call.durationMs)}
              </span>
            </div>
            <span className="break-all font-mono text-[11px] text-muted">{JSON.stringify(call.args)}</span>
            <span className={cn("text-xs", call.status === "error" && "text-error")}>{call.summary}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionLabel>Pasos de la última respuesta</SectionLabel>
        {info.steps.map((step) => (
          <div key={step.name} className="flex justify-between gap-2 rounded-lg border border-line-2 px-3 py-2.5">
            <span className="text-xs font-medium">{step.name}</span>
            <span className="font-mono text-xs text-ok">{formatMs(step.durationMs)}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionLabel>Tokens</SectionLabel>
        <div className="flex h-2 overflow-hidden rounded-full bg-line-2" aria-hidden="true">
          <div className="bg-accent" style={{ width: `${inputPercent}%` }} />
          <div className="flex-1 bg-accent/40" />
        </div>
        <Row label="Entrada">{formatNumber(info.tokens.input)}</Row>
        <Row label="Salida">{formatNumber(info.tokens.output)}</Row>
        <Row label="Total" strong>
          {formatNumber(totalTokens)}
        </Row>
      </section>

      <section className="mt-auto flex flex-col gap-1 border-t border-line-2 pt-3 text-xs">
        <Row label="Latencia total">{formatMs(info.latencyMs)}</Row>
        <Row label="Modelo">{info.model}</Row>
      </section>
    </div>
  );
}
