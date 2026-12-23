"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { DebugInfo } from "@/types/chat";
import { DebugPanel } from "./DebugPanel";

// Versión móvil: hoja que sube desde abajo
export function DebugSheet({ info, onClose }: { info: DebugInfo | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // Al abrir: foco en "Cerrar" y Escape cierra. Al cerrar: el foco vuelve al botón que lo abrió
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- solo al abrir y al cerrar

  return (
    <div className="fixed inset-0 z-40 xl:hidden" role="dialog" aria-modal="true" aria-label="Panel de debug">
      <button type="button" aria-label="Cerrar panel de debug" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-surface">
        <div className="sticky top-0 flex justify-end bg-surface px-2 pt-2">
          <Button ref={closeRef} variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar panel de debug">
            <X className="size-5" />
          </Button>
        </div>
        <DebugPanel info={info} />
      </div>
    </div>
  );
}
