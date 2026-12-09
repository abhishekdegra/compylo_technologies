import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { CTA } from "@/components/cta";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { ProjectPathPicker } from "@/components/project-path-picker";
import { ServiceExplorer } from "@/components/service-explorer";
import { ServiceIcon } from "@/components/service-icon";
import { getPageCopy, getServices } from "@/lib/content";
import { buildPageMetadata, buildServiceEntity, getInnerPageJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { getWebsiteSections } from "@/lib/website-settings";
import { visibleProjectPaths } from "@/lib/project-paths";
import { getServicePresentation } from "@/lib/service-presentation";
import { enabledWorkExample } from "@/lib/work-examples";
import styles from "./services.module.css";
import { ServiceVisual } from "./service-visual";
import { ServiceMotion } from "./service-motion";

export function generateMetadata() {
  return buildPageMetadata("services");
}

export default async function ServicesPage() {
  const [services, page, sections] = await Promise.all([getServices(), getPageCopy("services", { slug: "services", eyebrow: "Capabilities", headline: "A complete product team,", accent: "without the handoffs.", description: "Strategy, product design, software engineering and growth expertise—joined from day one, shaped around the outcome you need." }), getWebsiteSections()]);
  const showCatalogue = sections.servicesCatalogue.enabled && services.length > 0;
  const paths = visibleProjectPaths(sections.servicesGuide);
  const structuredData = await getInnerPageJsonLd({
    crumbs: [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }],
    extraEntities: services.map((service) => buildServiceEntity(service, absoluteUrl(`/services/${service.slug}`))),
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="services-title">
        <div className={`shell ${styles.heroGrid}`} data-explorer={showCatalogue}>
          <div className={styles.heroCopy}>
            <p className="eyebrow light">{page.eyebrow}</p>
            <h1 id="services-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              {showCatalogue && <a href="#capabilities" className="button">Compare services <ArrowDownRight size={17} aria-hidden="true" /></a>}
              {!showCatalogue && paths.length > 0 && <a href="#project-goals" className="button">Find a starting point</a>}
              <Link href="/book" className={styles.jump}>Book a free call</Link>
            </div>
          </div>
          {showCatalogue && <ServiceExplorer services={services.map(({ id, slug, title, summary, icon }) => ({ id, slug, title, summary, icon }))} />}
        </div>
      </section>

      {showCatalogue && (
        <section className={`section ${styles.catalogue}`} id="capabilities" aria-labelledby="capability-heading">
          <div className="shell">
            <div className={`${styles.sectionHead} ${styles.catalogueHead}`}>
              <div>
                <h2 id="capability-heading">{sections.servicesCatalogue.title}</h2>
                <p>{sections.servicesCatalogue.text}</p>
              </div>
              {paths.length > 0 && <a href="#project-goals" className={styles.goalJump}>Find a starting point <ArrowDownRight size={17} aria-hidden="true" /></a>}
            </div>
            <div className={styles.serviceGrid} data-service-grid>
              {services.map((service) => {
                const { fit } = getServicePresentation(service.slug, service.title);
                const example = enabledWorkExample(sections.workConcepts, fit?.example);
                const handoverExample = service.slug === "cloud-devops" && sections.aboutStory.enabled && sections.aboutStory.items[2]?.enabled;
                return (
                  <article key={service.id} id={service.slug} className={styles.serviceCard} data-service-card>
                    <div className={styles.serviceArt} aria-hidden="true">
                      <span className={styles.serviceBadge}><ServiceIcon name={service.icon} size={23} /></span>
                      <ServiceVisual slug={service.slug} />
                    </div>
                    <div className={styles.cardCopy}>
                      <h3><Link href={`/services/${service.slug}`}>{service.title}</Link></h3>
                      <p>{fit ? service.summary : service.description}</p>
                      {fit && <dl className={styles.serviceFit}><div><dt>What you get</dt><dd>{fit.delivery}</dd></div></dl>}
                      {(fit || service.capabilities.length > 0) && (
                        <details className={styles.details}>
                          <summary>What’s included</summary>
                          {fit && <dl className={styles.serviceFit}>
                            <div><dt>Good fit for</dt><dd>{fit.audience}</dd></div>
                            <div><dt>First milestone</dt><dd>{fit.milestone}</dd></div>
                          </dl>}
                          {fit && <p>{service.description}</p>}
                          {service.capabilities.length > 0 && <ul className="studio-tags">{service.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>}
                        </details>
                      )}
                      <div className={styles.cardActions}>
                        <Link href={`/contact?service=${encodeURIComponent(service.slug)}#project-brief`} className="button"
                          aria-label={`Discuss ${service.title}`}>Discuss this service <ArrowRight className={styles.discussArrow} size={15} aria-hidden="true" /></Link>
                        {example && <Link href={`/work?concept=${example}#work-concepts`} className={styles.exampleLink}
                          aria-label={`See an interactive example for ${service.title}`}>See an example</Link>}
                        {handoverExample && <Link href="/about#sample-handover" className={styles.exampleLink}
                          aria-label={`See a handover sample for ${service.title}`}>See a handover sample</Link>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {paths.length > 0 && <section className={`section ${styles.engagement}`} id="project-goals" aria-labelledby="engagement-heading">
        <div className="shell">
          <div className={styles.sectionHead}>
            <h2 id="engagement-heading">{sections.servicesGuide.title}</h2>
            <p>{sections.servicesGuide.text}</p>
          </div>
          <ProjectPathPicker paths={paths} />
        </div>
      </section>}

      <FaqSection />

      {sections.servicesCta.enabled && <div className={styles.closing}><CTA title={sections.servicesCta.title} text={sections.servicesCta.text} variant="capabilities" /></div>}
      {showCatalogue && <ServiceMotion />}
    </>
  );
}
