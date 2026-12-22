"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { EXAMPLE_REPO } from "@/data/constants";
import { parseRepo, repoPath } from "@/utils/github";

export function RepoForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const repo = parseRepo(value);
    if (!repo) {
      setError("Usá el formato owner/repo, por ejemplo facebook/react.");
      return;
    }
    router.push(repoPath(repo));
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        <label htmlFor="repo" className="text-[13px] font-medium">
          Repositorio
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div
            className={cn(
              "flex h-12 items-center gap-1.5 sm:flex-1 rounded-xl border bg-surface px-3.5 focus-within:outline-2 focus-within:outline-accent",
              error ? "border-error" : "border-control",
            )}
          >
            <span className="font-mono text-muted">github.com/</span>
            <input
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
              className="min-w-0 flex-1 bg-transparent font-mono outline-none placeholder:text-muted"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="rounded-xl">
            Analizar
          </Button>
        </div>
        <p id="repo-help" className={cn("flex items-center gap-1.5 text-xs", error ? "text-error" : "text-muted")} aria-live="polite">
          {error && <CircleAlert className="size-3.5 shrink-0" />}
          {error ?? "También podés pegar la URL completa del repositorio."}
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
