import type { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  // Phrase en italique sous le titre.
  subtitle?: ReactNode;
  // Élément aligné à droite du titre (sélecteur de mois, par exemple).
  aside?: ReactNode;
};

// En-tête commun à tous les écrans : grand titre en serif, puis une phrase en italique.
export default function PageHeader({ title, subtitle, aside }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[32px] leading-tight font-semibold">
          {title}
        </h1>
        {aside}
      </div>
      {subtitle && <p className="font-quote text-xl text-ink-muted italic">{subtitle}</p>}
    </header>
  );
}
