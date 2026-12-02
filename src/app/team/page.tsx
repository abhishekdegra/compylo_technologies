import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CodeXml, Linkedin, PenTool, UsersRound } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CTA } from "@/components/cta";
import { getPageCopy, getPublicMetadata, getTeam } from "@/lib/content";
import { getWebsiteSections } from "@/lib/website-settings";

const defaultMetadata: Metadata = { title: "Team", description: "The engineers, designers and strategists behind Compylo Technologies." };

export function generateMetadata() {
  return getPublicMetadata("team", defaultMetadata);
}
export const dynamic = "force-dynamic";

const disciplineIcons = [PenTool, CodeXml, UsersRound];

export default async function TeamPage() {
  const [team, page, sections] = await Promise.all([getTeam(), getPageCopy("team", { slug: "team", eyebrow: "The people", headline: "Small team.", accent: "Serious capability.", description: "Senior engineers, AI specialists, product designers and digital strategists working as one connected team." }), getWebsiteSections()]);
  return (
    <>
      <PageHero theme="team" eyebrow={page.eyebrow} title={<>{page.headline} {page.accent && <span className="text-accent">{page.accent}</span>}</>}
        actions={<>{sections.teamDisciplines.enabled && <a href="#team-disciplines" className="button">See how the team works</a>}<Link href="/careers" className="button button-secondary">Join the team</Link></>}
        aside={(
          <div className="team-diagram" aria-hidden="true">
            <span><PenTool /></span><span><CodeXml /></span><span><UsersRound /></span>
          </div>
        )}>
        {page.description}
      </PageHero>
      {team.length > 0 && (
        <section className="section studio-section">
          <div className="shell">
            <h2 className="studio-title">Meet the team.</h2>
            <div className="team-grid studio-team">
              {team.map((member) => (
                <article className="team-card" key={member.id}>
                  <div className="team-photo">{member.imageUrl ? <Image src={member.imageUrl} alt="" width={700} height={700} sizes="(max-width: 600px) 100vw, 33vw" /> : <div className="team-initials" aria-hidden="true">{member.name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</div>}</div>
                  <div className="team-copy">
                    <p className="studio-kicker">{member.role}</p><h3>{member.name}</h3><p>{member.bio}</p>
                    <ul className="studio-tags">{member.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                    {member.linkedinUrl && <a className="text-link" href={member.linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      {sections.teamDisciplines.enabled && <section className="section studio-section" id="team-disciplines">
        <div className="shell">
          <div className="studio-heading"><h2 className="studio-title">{sections.teamDisciplines.title}</h2><p>{sections.teamDisciplines.text}</p></div>
          <div className="team-disciplines">
            {disciplineIcons.map((Icon, index) => {
              const item = sections.teamDisciplines.items[index];
              return item.enabled && <article key={index}><span className="studio-icon"><Icon aria-hidden="true" /></span><h3>{item.title}</h3><p>{item.text}</p></article>;
            })}
          </div>
        </div>
      </section>}
      {sections.teamCta.enabled && <CTA title={sections.teamCta.title} text={sections.teamCta.text} />}
    </>
  );
}
