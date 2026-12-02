import Link from "next/link";
import { ArrowUpRight, CalendarDays, FileText } from "lucide-react";
import styles from "./cta.module.css";

const defaultTitle = "Have something ambitious in mind?";
const actions = [
  { id: "book", href: "/book", icon: CalendarDays, title: "Book a free call", description: "Talk through your idea in a 30-minute call." },
  { id: "brief", href: "/contact#project-brief", icon: FileText, title: "Send a project brief", description: "Share your goals and context in writing." },
] as const;

function HomeCTA({ title, text }: { title: string; text: string }) {
  return (
    <section id="start-a-project" className={`section-sm ${styles.section}`} aria-labelledby="start-a-project-title">
      <div className="shell">
        <div className={styles.panel} data-ambient-motion>
          <div className={styles.art} aria-hidden="true">
            <div className={styles.orbitField}>
              <span className={styles.orbit} />
              <span className={`${styles.orbit} ${styles.orbitCross}`} />
              <span className={styles.focusRing} />
              <span className={styles.core} />
            </div>
          </div>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Start a conversation</p>
            <h2 id="start-a-project-title">{title === defaultTitle
              ? <>Have something <span>ambitious in mind?</span></>
              : title}</h2>
            <p className={styles.description}>{text}</p>
          </div>
          <div className={styles.actions}>
            {actions.map(({ id, href, icon: Icon, title, description }) => (
              <Link key={id} href={id === "book" ? `${href}#call-booking` : href} className={styles.action} data-action={id}>
                <span className={styles.actionIcon}><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>
                <span className={styles.actionCopy}><strong>{title}</strong><small>{description}</small></span>
                <span className={styles.actionArrow}><ArrowUpRight size={21} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CTA({ title = defaultTitle, text = "Tell us what you’re building. We’ll bring honest thinking, a clear path and the engineering depth to move it forward.", variant }: { title?: string; text?: string; variant?: "home" | "portfolio" | "capabilities" }) {
  if (variant === "home") return <HomeCTA title={title} text={text} />;

  return (
    <section className="section-sm">
      <div className="shell">
        <div className="cta-panel studio-cta" data-variant={variant} data-ambient-motion={variant ? "" : undefined}>
          <div className="cta-content">
            <p className="eyebrow light">Start a conversation</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-options">
            {actions.map(({ id, href, icon: Icon, title, description }) => (
              <Link key={id} href={href} className="cta-option">
                <span className="cta-option-icon"><Icon size={22} aria-hidden="true" /></span>
                <span><strong>{title}</strong><small>{description}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
