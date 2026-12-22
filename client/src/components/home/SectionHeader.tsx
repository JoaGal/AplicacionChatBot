interface SectionHeaderProps {
  id?: string;
  eyebrow: string;
  title: string;
  text?: string;
}

// Encabezado de cada sección de la página de inicio
export function SectionHeader({ id, eyebrow, title, text }: SectionHeaderProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-2.5">
      <p className="text-xs font-semibold uppercase tracking-wider text-link">{eyebrow}</p>
      <h2 id={id} className="text-2xl font-bold leading-tight tracking-tight md:text-[30px]">
        {title}
      </h2>
      {text && <p className="text-[15px] text-muted md:text-base">{text}</p>}
    </div>
  );
}
