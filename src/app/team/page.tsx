import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CodeXml, Linkedin, MapPin, PenTool, UsersRound } from "lucide-react";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { getPageCopy, getTeam } from "@/lib/content";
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

export default async function TeamPage() {
  const [team, page, sections, structuredData] = await Promise.all([
    getTeam(),
    getPageCopy("team", { slug: "team", eyebrow: "The people", headline: "Small team.", accent: "Serious capability.", description: "Senior engineers, AI specialists, product designers and digital strategists working as one connected team." }),
    getWebsiteSections(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "Team", path: "/team" }] }),
  ]);
  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="team-title">
        <div className={`shell ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={`eyebrow ${styles.eyebrow}`}>{page.eyebrow}</p>
            <h1 id="team-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              {sections.teamDisciplines.enabled && (
                <a href="#team-disciplines" className={`button ${styles.primary}`}>
                  See how the team works <ArrowDown size={17} aria-hidden="true" />
                </a>
              )}
              <Link
                href="/careers"
                className={`button button-secondary ${styles.secondary}`}
                aria-label="Join the Compylo Technologies team and view open roles"
              >
                Join the team <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <aside className={styles.studioCard} aria-label="Studio structure">
            <div className={styles.diagramStage} aria-hidden="true">
              <div className={styles.nodes}>
                <span><PenTool size={24} /></span>
                <span><CodeXml size={26} /></span>
                <span><UsersRound size={24} /></span>
              </div>
            </div>
            <div className={styles.cardCaption}>
              <strong>Direct access to the people building your product.</strong>
              <p><MapPin size={15} aria-hidden="true" /> Jaipur studio · Remote-first engineering</p>
            </div>
          </aside>
        </div>
      </section>

      {team.length > 0 && (
        <section className="section studio-section">
          <div className="shell">
            <h2 className="studio-title">Meet the team.</h2>
            <div className="team-grid studio-team">
              {team.map((member) => (
                <article className="team-card" key={member.id}>
                  <div className="team-photo">
                    {member.imageUrl ? (
                      <Image src={member.imageUrl} alt={`${member.name}, ${member.role}`} width={700} height={700} sizes="(max-width: 600px) 100vw, 33vw" />
                    ) : (
                      <div className="team-initials" aria-hidden="true">{member.name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</div>
                    )}
                  </div>
                  <div className="team-copy">
                    <p className="studio-kicker">{member.role}</p>
                    <h3>{member.name}</h3>
                    <p>{member.bio}</p>
                    <ul className="studio-tags" role="list">{member.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                    {member.linkedinUrl && (
                      <a className="text-link" href={member.linkedinUrl} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`}>
                        <Linkedin size={16} aria-hidden="true" /> LinkedIn
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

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
                return item.enabled && (
                  <article key={index}>
                    <span className="studio-icon"><Icon aria-hidden="true" /></span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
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
