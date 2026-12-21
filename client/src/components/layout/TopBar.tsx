"use client";

import type { ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useShell } from "@/contexts/ShellContext";

interface TopBarProps {
  children?: ReactNode;
  actions?: ReactNode;
}

export function TopBar({ children, actions }: TopBarProps) {
  const { openMenu } = useShell();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-1.5 md:px-6">
      <Button variant="ghost" size="icon" onClick={openMenu} aria-label="Abrir menú" className="md:hidden">
        <Menu className="size-5" />
      </Button>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">{children}</div>
      {actions && <div className="flex items-center gap-1 md:gap-2">{actions}</div>}
    </header>
  );
}
