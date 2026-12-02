import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  art?: LucideIcon;
  aside?: ReactNode;
  theme?: "about" | "team" | "careers";
};

export function PageHero({ eyebrow, title, children, actions, art: Icon, aside, theme }: PageHeroProps) {
  return (
    <section className={`page-hero${Icon || aside ? "" : " page-hero-compact"}`} data-theme={theme}>
      <div className="shell page-hero-grid">
        <div className="page-hero-copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <div className="lead">{children}</div>
          {actions && <div className="page-hero-actions">{actions}</div>}
        </div>
        {aside ?? (Icon && (
          <div className="page-hero-art" aria-hidden="true">
            <div className="page-hero-orbit" />
            <div className="page-hero-symbol"><Icon strokeWidth={1.3} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}
