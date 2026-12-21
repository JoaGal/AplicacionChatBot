export const THEME_STORAGE_KEY = "theme";

// Se ejecuta en <head> antes de pintar para evitar el parpadeo del tema claro.
// Prioridad: tema guardado > preferencia del sistema.
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
