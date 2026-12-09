import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, PanelsTopLeft } from "lucide-react";
import { AmbientMotion } from "@/components/ambient-motion";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { WorkConcepts } from "@/components/work-concepts";
import { getPageCopy, getProjects, getServices } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";
import { enabledWorkExample } from "@/lib/work-examples";
import { workOfferingKeys } from "@/lib/work-offerings";
import { OfferingsExplorer } from "./offerings-explorer";
import { offeringIcons, offeringTabId } from "./offering-navigation";
import styles from "./work.module.css";

export function generateMetadata() {
  return buildPageMetadata("work");
}
export const dynamic = "force-dynamic";

const defaultHero = {
  slug: "work",
  eyebrow: "What we do",
  headline: "Build it. Run it.",
  accent: "Grow it.",
  description: "Explore the digital products, systems and growth services Compylo brings together for businesses at every stage.",
};

export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const [projects, savedHero, sections, query] = await Promise.all([getProjects(), getPageCopy("work", defaultHero), getWebsiteSections(), searchParams]);
  const usesOldHeadline = savedHero.headline === "Outcomes over" && savedHero.accent === "output.";
  const page = {
    eyebrow: savedHero.eyebrow === "Selected work" ? defaultHero.eyebrow : savedHero.eyebrow,
    headline: usesOldHeadline ? defaultHero.headline : savedHero.headline,
    accent: usesOldHeadline ? defaultHero.accent : savedHero.accent,
    description: savedHero.description === "A growing collection of products, platforms and transformations where thoughtful technology created measurable business value."
      ? defaultHero.description : savedHero.description,
  };
  const showConcepts = sections.workConcepts.enabled && sections.workConcepts.items.some(({ enabled }) => enabled);
  const [featured] = projects;
  const selectedConcept = enabledWorkExample(sections.workConcepts, query.concept);
  const conceptServices = showConcepts && (!featured || selectedConcept) ? await getServices() : [];
  const conceptSlugs = conceptServices.map(({ slug }) => slug);
  const conceptId = selectedConcept ? "work-concepts" : "work-examples";
  const showWork = Boolean(featured) || showConcepts;
  const offeringCategories = workOfferingKeys.flatMap((key) => {
    const category = sections[key];
    const items = category.items.filter(({ enabled }) => enabled);
    return category.enabled && items.length ? [{ ...category, key, items }] : [];
  });
  const showOfferings = sections.workOfferings.enabled && offeringCategories.length > 0;
  const showConceptDemo = showConcepts && (!featured || !!selectedConcept);
  const structuredData = await getInnerPageJsonLd({
    crumbs: [{ name: "Home", path: "/" }, { name: "Work", path: "/work" }],
  });
  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} data-directory={showOfferings} aria-labelledby="work-title">
        <div className={`shell ${styles.heroLayout}`} data-preview={showOfferings || !!featured}>
          <div className={styles.intro}>
            <p className="eyebrow">{page.eyebrow}</p>
            <h1 id="work-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              <Link href="/contact#project-brief" className="button">Start a project <ArrowUpRight size={16} aria-hidden="true" /></Link>
              {showWork && <a href={featured ? "#work-examples" : `#${conceptId}`} className="button button-secondary">{featured ? "See selected projects" : "Try a demo"} <ArrowDown size={16} aria-hidden="true" /></a>}
            </div>
          </div>
          {showOfferings ? (
            <nav className={styles.directory} aria-label="Explore Compylo offerings">
              <p className={styles.directoryTitle}>Explore our capabilities</p>
              <ul role="list">
                {offeringCategories.map(({ key, title, items }) => {
                  const Icon = offeringIcons[key];
                  return <li key={key} data-category={key}>
                    <a href={`#${offeringTabId(key)}`}>
                      <span className={styles.directoryIcon}><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                      <span className={styles.directoryCopy}><strong>{title}</strong><small>{items.slice(0, 2).map(({ title }) => title).join(" · ")}</small></span>
                      <ArrowUpRight className={styles.directoryArrow} size={17} aria-hidden="true" />
                    </a>
                  </li>;
                })}
              </ul>
            </nav>
          ) : featured ? (
            <a href="#work-examples" className={styles.featured}>
              <div className={styles.featuredVisual}>
                {featured.imageUrl ? <Image src={featured.imageUrl} alt={`${featured.title} (${featured.industry}) project preview`} fill sizes="(max-width: 800px) 90vw, 600px" preload /> : <PanelsTopLeft size={64} strokeWidth={1.2} aria-hidden="true" />}
              </div>
              <div><span>{featured.industry}</span><strong>{featured.title}</strong></div>
            </a>
          ) : null}
        </div>
      </section>
      {showOfferings && <OfferingsExplorer title={sections.workOfferings.title} text={sections.workOfferings.text} categories={offeringCategories} />}
      {projects.length ? (
        <section className={`section ${styles.portfolio}`} id="work-examples" aria-labelledby="selected-projects-title">
          <div className="shell">
            <h2 id="selected-projects-title" className="studio-title">Selected projects.</h2>
            <div className="project-grid studio-projects">
              {projects.map((project) => (
                <article className="project-card" key={project.id} data-featured={project.featured}>
                  <div className={`project-visual ${styles.projectImage}`}>
                    {project.imageUrl ? <Image src={project.imageUrl} alt={`${project.title} (${project.industry}) project preview`} width={1000} height={600} sizes="(max-width: 600px) 100vw, 50vw" /> :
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
      {showConceptDemo && <div className={`section ${styles.conceptSection}`}><div className="shell">
        <WorkConcepts key={selectedConcept ?? "default"} section={sections.workConcepts} serviceSlugs={conceptSlugs} initialConcept={selectedConcept} id={conceptId} />
      </div></div>}
      {sections.workCta.enabled && <CTA title={sections.workCta.title} text={sections.workCta.text} variant="portfolio" />}
      <AmbientMotion />
    </>
  );
}
