"use client";

import { createContext, useContext } from "react";

interface ShellContextValue {
  openMenu: () => void;
}

export const ShellContext = createContext<ShellContextValue>({ openMenu: () => {} });

// Permite abrir el menú móvil desde cualquier TopBar
export const useShell = () => useContext(ShellContext);
