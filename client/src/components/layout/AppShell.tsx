"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ConversationsProvider } from "@/contexts/ConversationsContext";
import { ShellContext } from "@/contexts/ShellContext";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  return (
    <ConversationsProvider>
      <ShellContext.Provider value={{ openMenu }}>
        {/* relative: los elementos absolutos (ej: textos sr-only) quedan adentro y no agrandan la página */}
        <div className="relative flex h-dvh overflow-hidden">
          <aside className="hidden w-60 shrink-0 border-r border-line bg-side md:flex">
            <Sidebar />
          </aside>
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>

        {menuOpen && (
          <div
            className="fixed inset-0 z-40 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
          >
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={closeMenu}
              className="absolute inset-0 bg-black/50"
            />
            <div className="relative flex h-full w-76 max-w-[85vw] border-r border-line bg-side">
              <Sidebar onClose={closeMenu} />
            </div>
          </div>
        )}
      </ShellContext.Provider>
    </ConversationsProvider>
  );
}
