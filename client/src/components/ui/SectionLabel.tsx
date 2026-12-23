import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

// Título chico en mayúsculas para secciones (sidebar, panel de debug)
export function SectionLabel({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-[11px] font-semibold uppercase tracking-wider text-muted", className)} {...props} />;
}
