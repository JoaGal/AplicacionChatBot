import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/Logo";

// Burbuja con el mensaje del usuario, alineada a la derecha
export function UserMessage({ text }: { text: string }) {
  return (
    <div className="max-w-[85%] self-end whitespace-pre-wrap rounded-2xl rounded-br-sm bg-bubble px-3.5 py-2.5">
      {text}
    </div>
  );
}

// Contenedor de cualquier mensaje del bot: logo a la izquierda y contenido a la derecha
// (también lo usan los estados de carga y error)
export function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <LogoMark />
      <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}
