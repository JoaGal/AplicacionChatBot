import { Check, X } from "lucide-react";
import { COMPARISON } from "@/data/landing";

// "Por qué no un chat cualquiera": GitHub Assistance contra un chat de IA genérico
export function ComparisonTable() {
  return (
    <>
      {/* Celular: una tarjeta por tema */}
      <ul className="flex flex-col gap-3 md:hidden">
        {COMPARISON.map(([topic, generic, ours]) => (
          <li
            key={topic}
            className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-4"
          >
            <p className="font-semibold">{topic}</p>
            <p className="flex gap-2 text-muted">
              <X className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="sr-only">Chat de IA genérico: </span>
                {generic}
              </span>
            </p>
            <p className="flex gap-2 rounded-lg bg-active px-2.5 py-2">
              <Check
                className="mt-0.5 size-4 shrink-0 text-ok"
                aria-hidden="true"
              />
              <span>
                <span className="font-semibold text-link">
                  GitHub Assistance:{" "}
                </span>
                {ours}
              </span>
            </p>
          </li>
        ))}
      </ul>

      {/* Desde tablet: tabla comparativa */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line-2 text-[13px]">
              <th scope="col" className="w-[34%] bg-subtle px-4.5 py-3.5">
                <span className="sr-only">Tema</span>
              </th>
              <th
                scope="col"
                className="w-[30%] bg-subtle px-4.5 py-3.5 font-semibold text-muted"
              >
                Chat de IA genérico
              </th>
              <th
                scope="col"
                className="w-[36%] bg-active px-4.5 py-3.5 font-bold text-link"
              >
                GitHub Assistance
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([topic, generic, ours]) => (
              <tr
                key={topic}
                className="border-b border-line-2 align-top last:border-0"
              >
                <th scope="row" className="px-4.5 py-3.5 font-semibold">
                  {topic}
                </th>
                <td className="px-4.5 py-3.5 text-muted">
                  <span className="flex gap-2">
                    <X className="mt-0.5 size-4 shrink-0" aria-label="No" />
                    {generic}
                  </span>
                </td>
                <td className="bg-subtle px-4.5 py-3.5">
                  <span className="flex gap-2">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-ok"
                      aria-label="Sí"
                    />
                    {ours}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
