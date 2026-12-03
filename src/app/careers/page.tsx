import Link from "next/link";
import { BrainCircuit, BriefcaseBusiness, FileText, Laptop2, Lightbulb, MapPin, TimerReset } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { CareerForm } from "@/components/career-form";
import { getJobs, getPageCopy } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";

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
  return (
    <>
      <JsonLd data={structuredData} />
      <PageHero theme="careers" eyebrow={page.eyebrow} title={<>{page.headline} {page.accent && <span className="text-accent">{page.accent}</span>}</>}
        actions={<a href={jobs.length ? "#open-roles" : "#apply"} className="button">{jobs.length ? "See open roles" : "Send a general application"}</a>}
        aside={<aside className="studio-manifesto careers-preview">
          <BriefcaseBusiness size={31} aria-hidden="true" />
          <p>{jobs.length ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "General applications welcome"}</p>
          {jobs.length > 0 && <ul>{jobs.slice(0, 3).map((job) => <li key={job.id}><a href={`#role-${job.slug}`}>{job.title}</a></li>)}</ul>}
        </aside>}>
        {page.description}
      </PageHero>
      <section className="section studio-section" id="open-roles">
        <div className="shell">
          <div className="studio-heading"><h2 className="studio-title">Open roles.</h2><p>{jobs.length ? "Compare the roles and choose the work you’d like to own." : "There are no vacancies listed right now. You can still share your résumé for future roles."}</p></div>
          {jobs.length ? (
            <div className="careers-board">
              {jobs.map((job) => (
                <article className="career-role" key={job.id} id={`role-${job.slug}`}>
                  <div>
                    <ul className="studio-tags">
                      <li><MapPin size={15} aria-hidden="true" />{job.location}</li><li>{job.type}</li><li>{job.experience}</li>
                    </ul>
                    <h3>{job.title}</h3><p>{job.summary}</p>
                    {job.description !== job.summary && (
                      <details className="studio-disclosure"><summary>Role details</summary><p>{job.description}</p></details>
                    )}
                  </div>
                  <Link className="button button-secondary" href={`/careers?role=${encodeURIComponent(job.slug)}#apply`} aria-label={`Apply for ${job.title}`}>Apply for this role</Link>
                </article>
              ))}
            </div>
          ) : <a className="button button-secondary" href="#apply" aria-label="Send a general job application to Compylo Technologies">Send a general application</a>}
        </div>
      </section>
      {sections.careersBenefits.enabled && <section className="section studio-dark">
        <div className="shell">
          <h2 className="studio-title">{sections.careersBenefits.title}</h2>
          <div className="studio-lanes careers-benefits">
            {benefitIcons.map((Icon, index) => {
              const item = sections.careersBenefits.items[index];
              return item.enabled && <article key={index}><Icon aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></article>;
            })}
          </div>
        </div>
      </section>}
      <section className="section studio-section">
        <div className="shell contact-layout studio-application">
          <div className="studio-heading"><span className="studio-icon"><FileText aria-hidden="true" /></span><h2 className="studio-title">Send your application.</h2><p>Choose a role and attach your résumé as a PDF under 5 MB. A short note about the work that excites you is welcome.</p></div>
          <CareerForm key={selectedJob?.id ?? "general"} jobs={jobs} defaultPosition={selectedJob?.title} />
        </div>
      </section>
    </>
  );
}
