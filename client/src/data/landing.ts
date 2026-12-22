import { Clock, FileText, FolderGit2, GitBranch, MessagesSquare, RefreshCw, Sparkles, Star, Tag, TriangleAlert, type LucideIcon } from "lucide-react";

// Textos de la página de inicio. Están acá para que page.tsx solo arme el diseño.

interface Item {
  icon?: LucideIcon;
  title: string;
  text: string;
}

export const TRUST_POINTS = ["Sin registro", "Datos en vivo de GitHub", "Tu análisis queda guardado"];

export const PROBLEMS: Item[] = [
  { icon: Clock, title: "Leer todo lleva horas", text: "Cada issue y cada PR hay que abrirlo, entenderlo y decidir qué hacer. Multiplicalo por todos los abiertos." },
  { icon: Tag, title: "Las etiquetas no alcanzan", text: "Muchos issues llegan sin etiquetar, o con etiquetas que cada persona usa distinto." },
  { icon: TriangleAlert, title: "Lo urgente se pierde", text: "Un bug crítico queda enterrado entre pedidos viejos, y un PR listo espera revisión sin que nadie lo note." },
];

export const AUDIENCES: Item[] = [
  { icon: GitBranch, title: "Mantenedores open source", text: "Ordenan la bandeja de issues en minutos y dedican su tiempo a resolver, no a clasificar." },
  { icon: FileText, title: "Tech leads y equipos", text: "Llegan a la planificación con los bugs priorizados, los PRs pendientes a la vista y el motivo de cada decisión." },
  { icon: Star, title: "Quien quiere contribuir", text: "Entiende en qué está un proyecto y encuentra issues accesibles para empezar a colaborar." },
];

export const STEPS: Item[] = [
  { icon: FolderGit2, title: "Ingresás un repositorio", text: "Cualquier repositorio público, por nombre o con su URL." },
  { icon: RefreshCw, title: "Lee sus issues y PRs en vivo", text: "Consulta la API de GitHub en el momento: nada de datos viejos." },
  { icon: Sparkles, title: "La IA los clasifica", text: "Detecta los problemas y les asigna tipo, prioridad y área, con el motivo. También te dice qué PRs necesitan atención." },
  { icon: MessagesSquare, title: "Seguís la charla", text: "Preguntá lo que necesites. El análisis queda guardado para volver cuando quieras." },
];

// Tabla "Por qué no un chat cualquiera": [tema, chat genérico, GitHub Assistance]
export const COMPARISON: [string, string, string][] = [
  ["Datos del repositorio", "Responde con lo que recuerda, que puede estar desactualizado", "Consulta la API de GitHub en vivo en cada pregunta"],
  ["Clasificación", "Cambia según cómo hagas la pregunta", "Siempre tipo, prioridad y área, validados antes de guardarse"],
  ["Fuentes", "No podés comprobar de dónde salió el dato", "Indica la fuente y enlaza a cada issue original"],
  ["Historial", "Se mezcla con cualquier otra conversación", "Una conversación guardada por repositorio"],
  ["Transparencia", "No muestra cómo llegó a la respuesta", "Panel de debug con herramientas usadas, tokens y tiempos"],
];
