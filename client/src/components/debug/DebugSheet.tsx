import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { DebugInfo } from "@/types/chat";
import { DebugPanel } from "./DebugPanel";

// Versión móvil: hoja que sube desde abajo
export function DebugSheet({ info, onClose }: { info: DebugInfo | null; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 xl:hidden" role="dialog" aria-modal="true" aria-label="Panel de debug">
      <button type="button" aria-label="Cerrar panel de debug" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-surface">
        <div className="sticky top-0 flex justify-end bg-surface px-2 pt-2">
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar panel de debug">
            <X className="size-5" />
          </Button>
        </div>
        <DebugPanel info={info} />
      </div>
    </div>
  );
}
