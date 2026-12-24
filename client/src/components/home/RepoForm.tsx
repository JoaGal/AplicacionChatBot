"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { EXAMPLE_REPO } from "@/data/constants";
import { parseRepo, repoPath } from "@/utils/github";

export function RepoForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const repo = parseRepo(value);
    if (!repo) {
      // Si pegó una página interna (github.com/owner/repo/issues...), se le explica qué pegar
      const isInnerPage = /github\.com\/[^/\s]+\/[^/\s]+\/\S+/i.test(value);
      setError(
        isInnerPage
          ? `Pegá la URL del repo, sin /issues ni otras páginas. Por ejemplo: github.com/${EXAMPLE_REPO}.`
          : `Usá el formato owner/repo, por ejemplo ${EXAMPLE_REPO}.`,
      );
      return;
    }
    router.push(repoPath(repo));
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        <label htmlFor="repo" className="text-[13px] font-medium">
          Repositorio público
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          {/* Tocar cualquier parte de la caja pone el cursor en el input (github.com/ no se puede editar) */}
          <div
            onClick={() => inputRef.current?.focus()}
            className={cn(
              "group flex h-13 cursor-text items-stretch overflow-hidden rounded-xl border bg-surface transition-colors sm:flex-1",
              "hover:border-accent focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/20",
              error ? "border-error" : "border-control",
            )}
          >
            <span aria-hidden="true" className="flex select-none items-center border-r border-line bg-subtle px-3 font-mono text-muted">
              github.com/
            </span>
            <input
              ref={inputRef}
              id="repo"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="owner/repo"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby="repo-help"
              className="min-w-0 flex-1 bg-transparent px-3 font-mono outline-none placeholder:text-muted group-hover:placeholder:text-ink-2"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="h-13 rounded-xl px-6 text-[15px]">
            Analizar gratis
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <p id="repo-help" className={cn("flex items-center gap-1.5 text-xs", error ? "text-error" : "text-muted")} aria-live="polite">
          {error && <CircleAlert className="size-3.5 shrink-0" />}
          {error ?? "También podés pegar la URL del repo."}
        </p>
      </form>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[13px] text-muted">Probá con</span>
        <Link href={`/repos/${EXAMPLE_REPO}`} className={buttonStyles({ variant: "chip", size: "sm", className: "font-mono" })}>
          {EXAMPLE_REPO}
        </Link>
      </div>
    </div>
  );
}
