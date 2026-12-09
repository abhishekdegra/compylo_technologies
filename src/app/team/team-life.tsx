import Image from "next/image";
import { CalendarDays, CodeXml, Laptop, Layers3, PackageCheck, UsersRound } from "lucide-react";
import type { WebsiteSection } from "@/lib/website-sections";
import styles from "./team-life.module.css";

const icons = [Laptop, CalendarDays, UsersRound, Layers3, CodeXml, PackageCheck];
const illustrations = ["remote-work", "work-week"] as const;

export function TeamLife({ section }: { section: WebsiteSection }) {
  if (!section.enabled) return null;

  const cards = icons.flatMap((Icon, index) => {
    const item = section.items[index];
    return item?.enabled ? [{ Icon, index, ...item }] : [];
  });
  if (cards.length === 0) return null;

  const heading = section.title === "Life at Compylo." ? "How the studio operates." : section.title;

  return (
    <section className={`section studio-section ${styles.section}`} id="team-life" aria-labelledby="team-life-title">
      <div className="shell">
        <div className={styles.intro}>
          <div className="studio-heading">
            <p className="eyebrow">Working rhythm</p>
            <h2 className="studio-title" id="team-life-title">{heading}</h2>
            <p>{section.text}</p>
          </div>
          <div className={styles.illustrations} aria-hidden="true">
            {illustrations.map((name) => (
              <Image key={name} src={`/team/${name}.svg`} alt="" aria-hidden="true" width={220} height={132} unoptimized />
            ))}
          </div>
        </div>
        <ul className={`team-disciplines ${styles.cards}`} role="list">
          {cards.map(({ Icon, index, title, text }) => (
            <li key={index}>
              <article>
                <span className="studio-icon"><Icon aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
