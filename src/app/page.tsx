import Link from "next/link";
import { headers } from "next/headers";
import { ArrowDown, ArrowUpRight, CalendarDays, CircleCheck, Gauge, GitBranch } from "lucide-react";
import { BrandOrbit } from "@/components/brand-orbit";
import { CTA } from "@/components/cta";
import { DeliverySteps } from "@/components/delivery-steps";
import { EngineeringMotion } from "@/components/engineering-motion";
import { FingerprintTrace } from "@/components/fingerprint-trace";
import { AmbientMotion } from "@/components/ambient-motion";
import { ServiceShowcase } from "@/components/service-showcase";
import { TechnologyMark, technologyMarks } from "@/components/technology-mark";
import { getCompanySettings, getPageCopy, getPublicMetadata, getServices } from "@/lib/content";
import { homeHero, refreshDefaultHomeHero } from "@/lib/home-hero";
import { getVisibleSocialLinks } from "@/lib/social";
import { getWebsiteSections } from "@/lib/website-settings";
import { websiteSections } from "@/lib/website-sections";
import "./capabilities.css";
import "./delivery.css";

const principles = [
  { id: "speed", visual: <Gauge size={29} strokeWidth={1.55} /> },
  { id: "security", visual: <FingerprintTrace /> },
  { id: "growth", visual: <><GitBranch size={29} strokeWidth={1.55} /><GitBranch className="engineering-branch-trace" size={29} strokeWidth={1.85} /></> },
];

export function generateMetadata() { return getPublicMetadata("home"); }

export default async function Home() {
  const [services, savedPage, requestHeaders, sections, company] = await Promise.all([
    getServices(),
    getPageCopy("home", homeHero),
    headers(),
    getWebsiteSections(),
    getCompanySettings(),
  ]);
  const page = refreshDefaultHomeHero(savedPage);
  const showWorkExamples = sections.workConcepts.enabled && sections.workConcepts.items.some(({ enabled }) => enabled);
  const showDelivery = sections.homeDelivery.enabled && sections.homeDelivery.items.some(({ enabled }) => enabled);
  const showStats = sections.homeStats.enabled && sections.homeStats.items.some(({ enabled }) => enabled);
  const visiblePrinciples = principles.flatMap((principle, index) => {
    const item = sections.homeEngineering.items[index];
    return item.enabled ? [{ ...principle, ...item }] : [];
  });
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://compylotechnologies.in",
    email: company.email,
    telephone: company.phone,
    address: company.location,
    sameAs: getVisibleSocialLinks(company).map((item) => item.url),
  };

  return (
    <>
      <script type="application/ld+json" nonce={requestHeaders.get("x-nonce") ?? undefined}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="launch-hero" aria-labelledby="launch-title">
        <div className="shell launch-grid">
          <div className="launch-copy">
            <p className="eyebrow">{page.eyebrow}</p>
            <h1 id="launch-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className="lead">{page.description}</p>
            <div className="launch-actions">
              <Link href="/book#call-booking" className="button"><CalendarDays size={18} aria-hidden="true" /> Book a free call</Link>
              {showWorkExamples
                ? <Link href="/work#work-examples" className="button button-secondary">See work examples</Link>
                : <Link href="/services" className="button button-secondary">Explore services</Link>}
            </div>
          </div>
          <BrandOrbit />
        </div>
        {sections.homeStack.enabled && <div className="shell stack-strip">
          <p>{sections.homeStack.title}</p>
          <ul>{technologyMarks.map(({ id, name }) => (
            <li key={id}><TechnologyMark id={id} size={24} /><span>{name}</span></li>
          ))}</ul>
        </div>}
      </section>

      {sections.homeServices.enabled && services.length > 0 && <section className="section capabilities-section" id="services" aria-labelledby="capabilities-title">
        <div className="shell">
          <div className="section-heading capabilities-heading">
            <div>
              <p className="eyebrow">What we build</p>
              <h2 id="capabilities-title">{sections.homeServices.title === websiteSections.homeServices.title
                ? <>From the first sketch<br className="desktop-break" /> to production.</> : sections.homeServices.title}</h2>
            </div>
            <p>{sections.homeServices.text}</p>
          </div>
          <ServiceShowcase services={services} showDetailsLink={sections.servicesCatalogue.enabled} />
        </div>
      </section>}

      {(sections.homeEngineering.enabled || showStats) && <section className="section section-dark engineering-section" id="why-compylo" aria-label="Why Compylo">
        <div className="shell">
          {sections.homeEngineering.enabled && <div className="engineering-grid" data-ambient-motion>
            <div className="section-heading">
              <p className="eyebrow light">Why Compylo</p>
              <h2 id="engineering-title">{sections.homeEngineering.title === websiteSections.homeEngineering.title
                ? <>Built for the day <span>after launch.</span></> : sections.homeEngineering.title}</h2>
              <p>{sections.homeEngineering.text}</p>
              <div className="engineering-actions">
                <Link href="/about" className="button engineering-primary">
                  How we work <span><ArrowUpRight size={17} aria-hidden="true" /></span>
                </Link>
                {showDelivery && <a href="#delivery" className="engineering-process">
                  See our process <ArrowDown size={16} aria-hidden="true" />
                </a>}
              </div>
              {visiblePrinciples.length > 0 && <EngineeringMotion />}
            </div>
            {visiblePrinciples.length > 0 && <ul className="engineering-principles" data-count={visiblePrinciples.length} role="list">
              {visiblePrinciples.map(({ id, visual, title, text }) => (
                <li key={id} className={`engineering-principle engineering-${id}`}>
                  <div className="engineering-icon" aria-hidden="true">{visual}</div>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>}
          </div>}
          {showStats && <dl className="engineering-stats">
            {sections.homeStats.items.map(({ enabled, title, text }, index) => enabled && (
              <div key={index}>
                <dt>{title}</dt>
                <dd>{text.replace(/[+★]$/, "")}<span>{text.match(/[+★]$/)?.[0]}</span></dd>
              </div>
            ))}
          </dl>}
        </div>
      </section>}

      {showDelivery && <section className="section delivery-section" id="delivery" aria-labelledby="delivery-title" data-ambient-motion>
        <div className="shell">
          <div className="delivery-heading">
            <div>
              <p className="eyebrow">How we deliver</p>
              <h2 id="delivery-title">{sections.homeDelivery.title === websiteSections.homeDelivery.title
                ? <>See what happens <span>at every stage.</span></> : sections.homeDelivery.title}</h2>
            </div>
            <p>{sections.homeDelivery.text}</p>
          </div>
          <DeliverySteps items={sections.homeDelivery.items} note={<><CircleCheck size={18} aria-hidden="true" /> Direct access to the team building your product.</>} />
        </div>
      </section>}
      {sections.homeCta.enabled && <CTA variant="home" title={sections.homeCta.title} text={sections.homeCta.text} />}
      <AmbientMotion />
    </>
  );
}
