import Link from "next/link";
import { ArrowDown, ArrowUpRight, BrainCircuit, BriefcaseBusiness, FileText, Laptop2, Lightbulb, MapPin, TimerReset } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { CareerForm } from "@/components/career-form";
import { getJobs, getPageCopy } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";
import styles from "./careers.module.css";

export function generateMetadata() {
  return buildPageMetadata("careers");
}
export const dynamic = "force-dynamic";

const benefitIcons = [BrainCircuit, Lightbulb, Laptop2, TimerReset];

export default async function CareersPage({ searchParams }: PageProps<"/careers">) {
  const [jobs, page, query, sections, structuredData] = await Promise.all([
    getJobs(),
    getPageCopy("careers", { slug: "careers", eyebrow: "Careers", headline: "Do the best work of your career—", accent: "so far.", description: "Work on meaningful digital products, learn with talented people and help shape a company where quality and momentum reinforce each other." }),
    searchParams,
    getWebsiteSections(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }] }),
  ]);
  const selectedJob = jobs.find((job) => job.slug === query.role);
  const benefits = sections.careersBenefits.items.flatMap((item, index) => item.enabled ? [{ ...item, Icon: benefitIcons[index], index }] : []);
  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="careers-title">
        <div className={`shell ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className="eyebrow">{page.eyebrow}</p>
            <h1 id="careers-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.heroActions}>
              <a href={jobs.length ? "#open-roles" : "#apply"} className={`button ${styles.primary}`}>
                {jobs.length ? "Explore open roles" : "Send a general application"}<ArrowDown size={17} aria-hidden="true" />
              </a>
              {sections.careersBenefits.enabled && benefits.length > 0 && <a href="#life-at-compylo" className={`button button-secondary ${styles.secondary}`}>Life at Compylo <ArrowDown size={16} aria-hidden="true" /></a>}
            </div>
          </div>
          <aside className={styles.preview} aria-label="Hiring at Compylo">
            <div className={styles.previewHeading}>
              <span className={styles.previewIcon}><BriefcaseBusiness size={21} aria-hidden="true" /></span>
              <h2>{jobs.length ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "General applications welcome"}</h2>
            </div>
            {jobs.length > 0 ? <ul role="list">{jobs.slice(0, 3).map((job) => (
              <li key={job.id}><a href={`#role-${job.slug}`}><span><strong>{job.title}</strong><small>{job.location} · {job.type}</small></span><ArrowUpRight size={17} aria-hidden="true" /></a></li>
            ))}</ul> : <p>Share your résumé and the kind of work you’d like to do at Compylo.</p>}
            {jobs.length > 3 && <a className={styles.allRoles} href="#open-roles">View all open roles <ArrowDown size={16} aria-hidden="true" /></a>}
          </aside>
        </div>
      </section>
      <section className={`section ${styles.roles}`} id="open-roles" aria-labelledby="open-roles-title">
        <div className="shell">
          <div className={styles.sectionHeading}><h2 id="open-roles-title">Open roles.</h2></div>
          {jobs.length ? (
            <div className={styles.roleList}>
              {jobs.map((job) => (
                <article className={styles.role} key={job.id} id={`role-${job.slug}`}>
                  <div className={styles.roleCopy}>
                    <h3>{job.title}</h3>
                    <ul className={styles.roleMeta} role="list">
                      <li><MapPin size={15} aria-hidden="true" />{job.location}</li><li>{job.type}</li><li>{job.experience}</li>
                    </ul>
                    <p>{job.summary}</p>
                    {(job.description !== job.summary || job.skills.length > 0) && (
                      <details className={styles.roleDetails}>
                        <summary>Role details</summary>
                        {job.description !== job.summary && <p>{job.description}</p>}
                        {job.skills.length > 0 && <ul className={styles.skills} aria-label="Skills" role="list">{job.skills.map((skill, index) => <li key={index}>{skill}</li>)}</ul>}
                      </details>
                    )}
                  </div>
                  <Link className={`button button-secondary ${styles.applyLink}`} href={`/careers?role=${encodeURIComponent(job.slug)}#apply`} aria-label={`Apply for ${job.title}`}>Apply for this role <ArrowUpRight size={17} aria-hidden="true" /></Link>
                </article>
              ))}
            </div>
          ) : <div className={styles.empty}>
            <BriefcaseBusiness size={27} aria-hidden="true" />
            <p>There are no vacancies listed right now. You can share your résumé for future roles.</p>
            <a className={`button button-secondary ${styles.applyLink}`} href="#apply">Send a general application <ArrowDown size={17} aria-hidden="true" /></a>
          </div>}
        </div>
      </section>
      {sections.careersBenefits.enabled && benefits.length > 0 && <section className={`section ${styles.culture}`} id="life-at-compylo" aria-labelledby="life-at-compylo-title">
        <div className="shell">
          <div className={`${styles.sectionHeading} ${styles.cultureHeading}`}>
            <h2 id="life-at-compylo-title">{sections.careersBenefits.title}</h2>
            <Link className={styles.teamLink} href="/team">Meet the team <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <ul className={styles.benefits} role="list">
            {benefits.map(({ Icon, index, title, text }) => (
              <li key={index} className={styles.benefit} data-benefit={index}>
                <div className={styles.benefitCopy}><h3>{title}</h3><p>{text}</p></div>
                <span className={styles.benefitArt} aria-hidden="true"><span className={styles.benefitIcon}><Icon size={26} /></span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>}
      <section className={`section ${styles.application}`} id="apply" aria-labelledby="apply-title">
        <div className={`shell ${styles.applicationGrid}`}>
          <div className={styles.applicationIntro}>
            <span className={styles.previewIcon}><FileText size={23} aria-hidden="true" /></span>
            <h2 id="apply-title">Send your application.</h2>
            {selectedJob ? <p>Applying for <strong>{selectedJob.title}</strong>. You can change the position in the form.</p> : <p>{jobs.length ? "Choose an open role or send a general application." : "Tell us what kind of work you’d like to do at Compylo."}</p>}
          </div>
          <div className={styles.formWrap}><CareerForm key={selectedJob?.id ?? "general"} jobs={jobs} defaultPosition={selectedJob?.title || (jobs.length ? "" : "General application")} /></div>
        </div>
      </section>
    </>
  );
}
