import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  CodeXml,
  Handshake,
  Layers3,
  MapPin,
  PenTool,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { getPageCopy } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { sectionDefaults } from "@/lib/website-sections";
import { getWebsiteSections } from "@/lib/website-settings";
import { TeamLife } from "./team-life";
import styles from "./team.module.css";

export function generateMetadata() {
  return buildPageMetadata("team");
}
export const dynamic = "force-dynamic";

const disciplineIcons = [PenTool, CodeXml, UsersRound];

const practiceGuilds = [
  {
    Icon: CodeXml,
    role: "Senior & Full Stack Engineering",
    title: "Web & Backend Systems",
    summary:
      "Senior and full-stack developers building resilient web platforms, APIs, relational data layers, and reliable cloud deployments.",
    focus: ["Next.js & React", "APIs & PostgreSQL", "Cloud & CI/CD"],
  },
  {
    Icon: Smartphone,
    role: "Cross-Platform App Engineering",
    title: "Mobile Products",
    summary:
      "Dedicated mobile engineers shipping responsive Android and iOS shopping, booking, and operations applications with clean native polish.",
    focus: ["iOS & Android", "Flutter & Mobile UI", "Offline-Safe Sync"],
  },
  {
    Icon: Sparkles,
    role: "AI & Automation Specialists",
    title: "Applied AI & Workflows",
    summary:
      "Engineers integrating conversational AI chat, automated voice calling workflows, and structured business automation that teams can audit.",
    focus: ["Voice & Chat Agents", "LLM Workflows", "Business Automation"],
  },
  {
    Icon: TrendingUp,
    role: "Designers & Growth Strategists",
    title: "Product UX & Digital Growth",
    summary:
      "Product designers and digital marketing specialists aligning interface clarity, technical SEO, analytics, and performance campaigns under one roof.",
    focus: ["UX & UI Systems", "Technical SEO", "Digital Marketing"],
  },
];

const collectivePillars = [
  {
    Icon: Handshake,
    title: "Partner-led accountability",
    text: "Our 10+ collective operates as a partnership of senior practitioners—not a hierarchy of managers forwarding tickets to unknown juniors.",
  },
  {
    Icon: Layers3,
    title: "Cross-functional by default",
    text: "Engineers, designers, AI builders, and digital growth specialists sit in the same sprint cycle so architecture and growth reinforce each other.",
  },
  {
    Icon: ShieldCheck,
    title: "Direct access to builders",
    text: "You speak directly with the engineers and strategists shaping your codebase—faster decisions, clear trade-offs, and transparent weekly milestones.",
  },
];

const defaultTeamHero = {
  slug: "team",
  eyebrow: "The collective",
  headline: "10+ builders.",
  accent: "One partner-led studio.",
  description:
    "Senior engineers, mobile & full-stack developers, AI specialists, product designers and digital growth strategists working together in partnership.",
};

export default async function TeamPage() {
  const [savedPage, sections, structuredData] = await Promise.all([
    getPageCopy("team", defaultTeamHero),
    getWebsiteSections(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "Team", path: "/team" }] }),
  ]);

  const usesOldHeadline =
    savedPage.headline === "Small team." && savedPage.accent === "Serious capability.";
  const page = {
    eyebrow: savedPage.eyebrow === "The people" ? defaultTeamHero.eyebrow : savedPage.eyebrow,
    headline: usesOldHeadline ? defaultTeamHero.headline : savedPage.headline,
    accent: usesOldHeadline ? defaultTeamHero.accent : savedPage.accent,
    description:
      savedPage.description ===
      "Senior engineers, AI specialists, product designers and digital strategists working as one connected team."
        ? defaultTeamHero.description
        : savedPage.description,
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="team-title">
        <div className={`shell ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={`eyebrow ${styles.eyebrow}`}>{page.eyebrow}</p>
            <h1 id="team-title">
              {page.headline}
              {page.accent && (
                <>
                  {" "}
                  <span>{page.accent}</span>
                </>
              )}
            </h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              <a href="#team-guilds" className={`button ${styles.primary}`}>
                Explore our practice guilds <ArrowDown size={17} aria-hidden="true" />
              </a>
              <Link
                href="/careers"
                className={`button button-secondary ${styles.secondary}`}
                aria-label="Join the Compylo Technologies team and view open roles"
              >
                Join the collective <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <aside className={styles.studioCard} aria-label="Collective capabilities">
            <div className={styles.diagramStage} aria-hidden="true">
              <div className={styles.podGrid}>
                <div className={styles.podNode}>
                  <CodeXml size={18} />
                  <span>Full-Stack Eng</span>
                </div>
                <div className={styles.podNode}>
                  <Smartphone size={18} />
                  <span>Mobile Apps</span>
                </div>
                <div className={styles.podNode}>
                  <Sparkles size={18} />
                  <span>AI &amp; Automation</span>
                </div>
                <div className={styles.podNode}>
                  <TrendingUp size={18} />
                  <span>UX &amp; Growth</span>
                </div>
              </div>
            </div>
            <div className={styles.cardCaption}>
              <strong>10+ co-builders owning delivery together—no middle layers.</strong>
              <p>
                <MapPin size={15} aria-hidden="true" /> Jaipur studio · Partner-led &amp; remote-first
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className={`section ${styles.guildsSection}`} id="team-guilds" aria-labelledby="guilds-title">
        <div className="shell">
          <div className="studio-heading">
            <p className="eyebrow">Capabilities across the team</p>
            <h2 id="guilds-title" className="studio-title">
              Four specialist guilds. One delivery unit.
            </h2>
            <p>
              Instead of pyramid hierarchy or isolated departments, our 10+ partnership combines four hands-on disciplines around each product.
            </p>
          </div>
          <ul className={styles.guildGrid} role="list">
            {practiceGuilds.map(({ Icon, role, title, summary, focus }) => (
              <li key={title}>
                <article className={styles.guildCard}>
                  <div className={styles.guildHead}>
                    <span className={styles.guildIcon} aria-hidden="true">
                      <Icon size={21} />
                    </span>
                    <div className={styles.guildMeta}>
                      <small>{role}</small>
                      <h3>{title}</h3>
                    </div>
                  </div>
                  <p>{summary}</p>
                  <ul className="studio-tags" role="list">
                    {focus.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`section ${styles.modelSection}`} aria-labelledby="collective-model-title">
        <div className="shell">
          <div className={styles.modelHead}>
            <p className="eyebrow">Why partnership matters</p>
            <h2 id="collective-model-title">
              Senior specialists on the work—not hidden behind management tiers.
            </h2>
            <p>
              Every engagement puts experienced engineers, designers, and growth specialists directly in the room with your stakeholders from day one through handover.
            </p>
          </div>
          <ul className={styles.modelGrid} role="list">
            {collectivePillars.map(({ Icon, title, text }) => (
              <li key={title}>
                <article className={styles.modelCard}>
                  <span aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {sections.teamDisciplines.enabled && (
        <section className="section studio-section" id="team-disciplines">
          <div className="shell">
            <div className="studio-heading">
              <h2 className="studio-title">{sections.teamDisciplines.title}</h2>
              <p>{sections.teamDisciplines.text}</p>
            </div>
            <div className="team-disciplines">
              {disciplineIcons.map((Icon, index) => {
                const item = sections.teamDisciplines.items[index];
                return (
                  item.enabled && (
                    <article key={index}>
                      <span className="studio-icon">
                        <Icon aria-hidden="true" />
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </article>
                  )
                );
              })}
            </div>
          </div>
        </section>
      )}

      <TeamLife section={sections.teamLife ?? sectionDefaults("teamLife")} />
      {sections.teamCta.enabled && <CTA title={sections.teamCta.title} text={sections.teamCta.text} />}
    </>
  );
}
