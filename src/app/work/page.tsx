import Image from "next/image";
import Link from "next/link";
import { PanelsTopLeft } from "lucide-react";
import { AmbientMotion } from "@/components/ambient-motion";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { WorkConcepts } from "@/components/work-concepts";
import { getPageCopy, getProjects, getServices } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";
import { enabledWorkExample } from "@/lib/work-examples";
import styles from "./work.module.css";

export function generateMetadata() {
  return buildPageMetadata("work");
}
export const dynamic = "force-dynamic";

export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const [projects, page, sections, query] = await Promise.all([getProjects(), getPageCopy("work", { slug: "work", eyebrow: "Selected work", headline: "Outcomes over", accent: "output.", description: "A growing collection of products, platforms and transformations where thoughtful technology created measurable business value." }), getWebsiteSections(), searchParams]);
  const showConcepts = sections.workConcepts.enabled && sections.workConcepts.items.some(({ enabled }) => enabled);
  const [featured] = projects;
  const selectedConcept = enabledWorkExample(sections.workConcepts, query.concept);
  const conceptServices = showConcepts && (!featured || selectedConcept) ? await getServices() : [];
  const conceptSlugs = conceptServices.map(({ slug }) => slug);
  const conceptId = selectedConcept ? "work-concepts" : "work-examples";
  const showWork = Boolean(featured) || showConcepts;
  const structuredData = await getInnerPageJsonLd({
    crumbs: [{ name: "Home", path: "/" }, { name: "Work", path: "/work" }],
  });
  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="work-title">
        <div className={`shell ${styles.heroLayout}`} data-preview={showWork}>
          <div className={styles.intro}>
            <p className="eyebrow">{page.eyebrow}</p>
            <h1 id="work-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              {showWork && <a href={featured ? "#work-examples" : `#${conceptId}`} className="button">Explore {featured ? "projects" : "the concepts"}</a>}
              <Link href="/contact#project-brief" className={`button${showWork ? " button-secondary" : ""}`}
                aria-label="Start a software project with Compylo Technologies">Start a project</Link>
            </div>
          </div>
          {featured ? (
            <a href="#work-examples" className={styles.featured}>
              <div className={styles.featuredVisual}>
                {featured.imageUrl ? <Image src={featured.imageUrl} alt={`${featured.title} (${featured.industry}) project preview`} fill sizes="(max-width: 800px) 90vw, 600px" /> : <PanelsTopLeft size={64} strokeWidth={1.2} aria-hidden="true" />}
              </div>
              <div><span>{featured.industry}</span><strong>{featured.title}</strong></div>
            </a>
          ) : showConcepts && <WorkConcepts key={selectedConcept ?? "default"} section={sections.workConcepts} serviceSlugs={conceptSlugs} initialConcept={selectedConcept} id={conceptId} />}
        </div>
      </section>
      {projects.length ? (
        <section className={`section ${styles.portfolio}`} id="work-examples" aria-labelledby="selected-projects-title">
          <div className="shell">
            <h2 id="selected-projects-title" className="studio-title">Selected projects.</h2>
            <div className="project-grid studio-projects">
              {projects.map((project) => (
                <article className="project-card" key={project.id} data-featured={project.featured}>
                  <div className={`project-visual ${styles.projectImage}`}>
                    {project.imageUrl ? <Image src={project.imageUrl} alt={`${project.title} (${project.industry}) project preview`} width={1000} height={700} sizes="(max-width: 600px) 100vw, 50vw" /> :
                      <div className="project-placeholder" aria-hidden="true"><PanelsTopLeft size={56} strokeWidth={1.3} /></div>}
                  </div>
                  <div className="project-copy">
                    <p className="studio-kicker">{project.industry}</p>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <ul className="studio-tags">{project.services.map((service) => <li key={service}>{service}</li>)}</ul>
                    {project.description && <details className="studio-disclosure"><summary>Project details</summary><p>{project.description}</p></details>}
                    {project.projectUrl && <a href={project.projectUrl} target="_blank" rel="noreferrer" className="text-link" aria-label={`View ${project.title} project`}>View project</a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {featured && selectedConcept && <div className="section"><div className="shell">
        <WorkConcepts key={selectedConcept} section={sections.workConcepts} serviceSlugs={conceptSlugs} initialConcept={selectedConcept} id={conceptId} />
      </div></div>}
      {sections.workCta.enabled && <CTA title={sections.workCta.title} text={sections.workCta.text} variant="portfolio" />}
      <AmbientMotion />
    </>
  );
}
