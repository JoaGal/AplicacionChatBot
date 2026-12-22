import type { ReactNode } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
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
        <p className="text-muted">Acá vas a ver qué herramientas usó la IA, cuántos tokens consumió y cuánto tardó cada respuesta.</p>
      </div>
    );
  }

  const totalTokens = info.tokens.input + info.tokens.output;
  const inputPercent = Math.round((info.tokens.input / totalTokens) * 100);

  return (
    <div className="flex min-h-full flex-col gap-6 p-4.5 text-[13px]">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Debug</h2>
        <span className="font-mono text-[11px] text-muted">req {info.requestId}</span>
      </div>

      <section className="flex flex-col gap-2">
        <SectionLabel>Decisión del LLM</SectionLabel>
        <Row label="Intención">{info.intent}</Row>
        <Row label="Tools elegidas">{info.toolCalls.length}</Row>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionLabel>Llamadas a tools</SectionLabel>
        {info.toolCalls.map((call) => (
          <div key={call.name} className="flex flex-col gap-1 rounded-lg border border-line-2 px-3 py-2.5">
            <div className="flex justify-between gap-2">
              <span className="font-mono text-xs font-medium">{call.name}</span>
              <span className="text-xs font-medium text-ok">
                {call.status} · {formatMs(call.durationMs)}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted">{call.args}</span>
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
        <Row label="Rate limit del chat">
          {info.chatRateLimit.used} / {info.chatRateLimit.limit} por min
        </Row>
      </section>
    </div>
  );
}
