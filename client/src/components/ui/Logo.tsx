import Link from "next/link";
import { cn } from "@/utils/cn";

export const APP_NAME = "GitHub Assistance";

// El logo se usa como máscara: toma el color de acento y se adapta al tema claro/oscuro
const logoMask = "url(/logo-mask.png) center / contain no-repeat";

export function LogoMark({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block size-7 shrink-0 bg-accent", className)} style={{ mask: logoMask, WebkitMask: logoMask }} />;
}

interface LogoProps {
  className?: string;
  /** Se ejecuta al tocar el logo (por ejemplo, para cerrar el menú móvil) */
  onClick?: () => void;
}

// Logo + nombre: siempre lleva al inicio
export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
    >
      <LogoMark className="size-8" />
      <span className="text-base font-bold tracking-tight">{APP_NAME}</span>
    </Link>
  );
}
