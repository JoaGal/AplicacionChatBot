import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { ComparisonTable } from "@/components/home/ComparisonTable";
import { LaptopDemo } from "@/components/home/LaptopDemo";
import { RepoForm } from "@/components/home/RepoForm";
import { SectionHeader } from "@/components/home/SectionHeader";
import { TriagePreview } from "@/components/home/TriagePreview";
import { TopBar } from "@/components/layout/TopBar";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AUDIENCES, PROBLEMS, STEPS, TRUST_POINTS } from "@/data/landing";

export default function HomePage() {
  return (
    <>
      <TopBar
        actions={
          <>
            <a href="#como-funciona" className="hidden px-2 text-[13px] text-ink-2 hover:text-ink lg:block">
              Cómo funciona
            </a>
            <a href="#diferencia" className="hidden px-2 text-[13px] text-ink-2 hover:text-ink lg:block">
              Por qué no un chat cualquiera
            </a>
            <ThemeToggle />
          </>
        }
      >
        <Logo className="md:hidden" />
      </TopBar>

      <main id="contenido" className="flex-1 overflow-y-auto scroll-smooth">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-20 px-5 py-10 md:px-10 md:py-14 lg:gap-26">
          {/* Hero: qué es y qué obtenés */}
          <section className="grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
            <div className="flex flex-col gap-7">
              <div className="flex flex-col gap-3.5">
                <p className="flex items-center gap-2 self-start rounded-full bg-active px-3 py-1 text-xs font-semibold text-link">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Triage de issues y pull requests con IA
                </p>
                <h1 className="text-[32px] font-bold leading-[1.1] tracking-tight md:text-[42px]">Sabé qué atender primero en cualquier repositorio</h1>
                <p className="text-base text-muted md:text-[17px]">
                  Pegá un repositorio público de GitHub. El asistente lee sus issues y pull requests reales, detecta los problemas, los clasifica por
                  tipo, prioridad y área, y te explica por qué. Después le seguís preguntando en lenguaje natural.
                </p>
              </div>
              <RepoForm />
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-2">
                {TRUST_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-1.5">
                    <Check className="size-4 text-ok" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <TriagePreview />
          </section>

          {/* El problema */}
          <section aria-labelledby="problema" className="flex flex-col gap-7">
            <SectionHeader
              id="problema"
              eyebrow="El problema"
              title="Issues y pull requests se acumulan más rápido de lo que alguien puede revisarlos"
              text="En un repositorio activo, ordenar issues y revisar PRs a mano es un trabajo que nadie quiere hacer y que siempre queda para después."
            />
            <ul className="grid gap-4 md:grid-cols-3">
              {PROBLEMS.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Card className="flex h-full flex-col gap-2.5 rounded-2xl p-5.5">
                    {Icon && <Icon className="size-5.5 text-link" aria-hidden="true" />}
                    <p className="text-[15px] font-semibold">{title}</p>
                    <p className="text-muted">{text}</p>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          {/* Para quién es */}
          <section aria-labelledby="para-quien" className="flex flex-col gap-7">
            <SectionHeader id="para-quien" eyebrow="Para quién es" title="Para quien tiene que decidir qué se hace primero" />
            <ul className="grid gap-4 md:grid-cols-3">
              {AUDIENCES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex flex-col gap-2.5 rounded-2xl border border-line-2 bg-subtle p-5.5">
                  {Icon && (
                    <span className="flex size-10 items-center justify-center rounded-lg bg-active">
                      <Icon className="size-5 text-link" aria-hidden="true" />
                    </span>
                  )}
                  <p className="text-[15px] font-semibold">{title}</p>
                  <p className="text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Cómo funciona */}
          <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="flex scroll-mt-6 flex-col gap-7">
            <SectionHeader id="como-funciona-titulo" eyebrow="Cómo funciona" title="De un nombre de repositorio a un plan de trabajo" />
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title}>
                  <Card className="flex h-full flex-col gap-2 rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-link">0{i + 1}</span>
                      {Icon && <Icon className="size-4.5 text-muted" aria-hidden="true" />}
                    </div>
                    <p className="text-[15px] font-semibold">{title}</p>
                    <p className="text-[13px] text-muted">{text}</p>
                  </Card>
                </li>
              ))}
            </ol>
            <div className="pt-4 md:pt-8">
              <LaptopDemo />
            </div>
          </section>

          {/* Diferencia con un chat genérico */}
          <section id="diferencia" aria-labelledby="diferencia-titulo" className="flex scroll-mt-6 flex-col gap-7">
            <SectionHeader
              id="diferencia-titulo"
              eyebrow="Por qué no un chat cualquiera"
              title="Un chat genérico adivina. Este mira el repositorio."
              text="La diferencia está en de dónde salen los datos y en que podés verificar cada respuesta."
            />
            <ComparisonTable />
          </section>

          {/* Llamado final */}
          <section className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-line bg-active px-6 py-8 md:flex-row md:items-center md:px-10 md:py-9">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold tracking-tight md:text-[26px]">Probalo con un repositorio que conozcas</h2>
              <p className="text-[15px] text-ink-2">En menos de un minuto vas a ver si la clasificación coincide con lo que vos harías.</p>
            </div>
            <Link href="#repo" className={buttonStyles({ variant: "primary", size: "lg", className: "h-13 shrink-0 rounded-xl px-6 text-[15px]" })}>
              Analizar un repositorio
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>

          <footer className="flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row">
            <p>Solo repositorios públicos. Tu historial queda asociado a este navegador, sin cuentas ni datos personales.</p>
            <p>Hecho con Next.js, Express, OpenAI y Supabase.</p>
          </footer>
        </div>
      </main>
    </>
  );
}
