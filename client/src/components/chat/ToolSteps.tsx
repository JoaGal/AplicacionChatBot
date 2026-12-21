import { Check, Circle, LoaderCircle } from "lucide-react";
import { cn } from "@/utils/cn";
import type { StepStatus, ToolStep } from "@/types/chat";

const ICONS: Record<StepStatus, React.ReactNode> = {
  done: <Check className="size-3.5 text-ok" aria-hidden="true" />,
  running: <LoaderCircle className="size-3.5 animate-spin text-link motion-reduce:animate-none" aria-hidden="true" />,
  pending: <Circle className="size-3.5 text-muted" aria-hidden="true" />,
};

export function ToolSteps({ steps }: { steps: ToolStep[] }) {
  return (
    <ol aria-label="Pasos ejecutados" className="flex flex-col gap-1 rounded-lg border border-line-2 bg-subtle px-3.5 py-2.5 text-[13px]">
      {steps.map((step) => (
        <li key={step.id} className={cn("flex items-center gap-2", step.status === "running" && "font-medium", step.status === "pending" && "text-muted")}>
          {ICONS[step.status]}
          {step.label}
          {step.detail && <span className="font-mono text-xs font-normal text-muted">· {step.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
