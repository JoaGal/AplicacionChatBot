import { Bug, Database, FileJson, FolderGit2, Link2, PanelRight, Sparkles } from "lucide-react";
import { LaptopDemo } from "@/components/home/LaptopDemo";
import { RepoForm } from "@/components/home/RepoForm";
import { TopBar } from "@/components/layout/TopBar";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const steps = [
  { icon: FolderGit2, title: "Ingresás un repositorio", text: "Cualquier repositorio público, como facebook/react, o directamente su URL." },
  { icon: Bug, title: "Consulta sus issues", text: "El asistente trae los issues abiertos usando la API REST de GitHub." },
  { icon: Sparkles, title: "La IA los clasifica", text: "Interpreta cada problema y le asigna tipo, prioridad y área, con el motivo." },
  { icon: Database, title: "Guarda y te muestra el análisis", text: "El resultado se valida, se guarda y aparece en el chat con enlace a cada issue." },
];

const highlights = [
  { icon: FileJson, title: "Resultados estructurados", text: "La IA devuelve JSON que se valida antes de guardarse, así el análisis siempre tiene el mismo formato." },
  { icon: Link2, title: "Con fuentes", text: "Cada respuesta indica de qué API salió el dato y enlaza al issue original en GitHub." },
  { icon: PanelRight, title: "Transparente", text: "El panel de debug muestra qué herramientas usó la IA, cuántos tokens consumió y cuánto tardó." },
];

export default function HomePage() {
  return (
    <>
      <TopBar actions={<ThemeToggle />}>
        <Logo className="md:hidden" />
      </TopBar>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-6xl flex-col gap-16 px-5 py-10 md:px-8 md:py-14 lg:gap-24">
          <section className="flex max-w-2xl flex-col gap-7">
            <div className="flex flex-col gap-3">
              <SectionLabel className="text-link">Triage de issues con IA</SectionLabel>
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight md:text-[38px]">Entendé qué pasa en cualquier repositorio de GitHub</h1>
              <p className="text-[15px] text-muted md:text-base">
                Preguntá en lenguaje natural por un repositorio público. El asistente revisa sus issues y pull requests, interpreta cada problema y los
                clasifica por tipo, prioridad y área para que sepas qué atender primero.
              </p>
            </div>
            <RepoForm />
          </section>

          <section aria-labelledby="como-funciona" className="flex flex-col gap-6">
            <h2 id="como-funciona" className="text-xl font-semibold tracking-tight md:text-2xl">
              Cómo funciona
            </h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title}>
                  <Card className="flex h-full flex-col gap-3 p-5">
                    <div className="flex items-center justify-between">
                      <Icon className="size-5 text-link" aria-hidden="true" />
                      <span className="font-mono text-xs text-muted">0{i + 1}</span>
                    </div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-[13px] text-muted">{text}</p>
                  </Card>
                </li>
              ))}
            </ol>
            <div className="pt-6 md:pt-10">
              <LaptopDemo />
            </div>
          </section>

          <section aria-labelledby="por-que" className="flex flex-col gap-6">
            <h2 id="por-que" className="text-xl font-semibold tracking-tight md:text-2xl">
              Más que un resumen
            </h2>
            <ul className="grid gap-6 sm:grid-cols-3">
              {highlights.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3 sm:flex-col sm:gap-2">
                  <Icon className="size-5 shrink-0 text-link" aria-hidden="true" />
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold">{title}</p>
                    <p className="text-[13px] text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <footer className="border-t border-line pt-6 text-xs text-muted">Hecho con Next.js, Tailwind CSS, Express, OpenAI y Supabase.</footer>
        </div>
      </main>
    </>
  );
}
