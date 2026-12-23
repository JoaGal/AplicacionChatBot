"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ConversationsProvider } from "@/contexts/ConversationsContext";
import { ShellContext } from "@/contexts/ShellContext";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    // Al abrir: foco en el primer botón o link del menú. Al cerrar: vuelve al botón que lo abrió
    const opener = document.activeElement as HTMLElement | null;
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, [menuOpen, closeMenu]);

  return (
    <ConversationsProvider>
      <ShellContext.Provider value={{ openMenu }}>
        {/* relative: los elementos absolutos (ej: textos sr-only) quedan adentro y no agrandan la página */}
        {/* Solo aparece al apretar Tab: lleva directo al contenido, salteando la barra lateral */}
        <a
          href="#contenido"
          className="sr-only rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50"
        >
          Saltar al contenido
        </a>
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
            <div ref={menuRef} className="relative flex h-full w-76 max-w-[85vw] border-r border-line bg-side">
              <Sidebar onClose={closeMenu} />
            </div>
          </div>
        )}
      </ShellContext.Provider>
    </ConversationsProvider>
  );
}
