import { ArrowUpRight, PanelRight } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface ChatHeaderProps {
  repoName: string;
  isPublic: boolean;
  showDebug: boolean;
  onToggleDebug: () => void;
}

// Barra superior del chat: repo, link a GitHub, tema y botón de debug
export function ChatHeader({ repoName, isPublic, showDebug, onToggleDebug }: ChatHeaderProps) {
  return (
    <TopBar
      actions={
        <>
          <ThemeToggle />
          <Button size="icon" variant="ghost" onClick={onToggleDebug} aria-label="Ver panel de debug" className="md:hidden">
            <PanelRight className="size-4" />
          </Button>
          <Button size="sm" onClick={onToggleDebug} aria-pressed={showDebug} className="hidden md:inline-flex">
            <PanelRight className="size-4" />
            Panel de debug
          </Button>
        </>
      }
    >
      <h1 className="truncate font-mono text-[15px] font-medium">{repoName}</h1>
      {isPublic && <Badge className="hidden rounded-full border border-line font-normal text-muted sm:inline-flex">Público</Badge>}
      <a
        href={`https://github.com/${repoName}`}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden items-center gap-1 text-[13px] text-link hover:underline sm:inline-flex"
      >
        Ver en GitHub
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </a>
    </TopBar>
  );
}
