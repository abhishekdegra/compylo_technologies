import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Check } from "lucide-react";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { ServiceIcon } from "@/components/service-icon";
import { getServices } from "@/lib/content";
import { buildServiceEntity, buildServiceMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getServicePresentation } from "@/lib/service-presentation";
import { absoluteUrl } from "@/lib/site";
import { getWebsiteSections } from "@/lib/website-settings";
import styles from "../services.module.css";
import { ServiceVisual } from "../service-visual";

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((item) => item.slug === slug);
  if (!service) return {};
  return buildServiceMetadata(service);
}

export default async function ServiceDetailPage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const [services, sections] = await Promise.all([getServices(), getWebsiteSections()]);
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();

  const { fit, stages } = getServicePresentation(service.slug, service.title);
  const structuredData = await getInnerPageJsonLd({
    crumbs: [
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: service.title, path: `/services/${service.slug}` },
    ],
    extraEntities: [buildServiceEntity(service, absoluteUrl(`/services/${service.slug}`))],
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <div className={styles.detail}>
      <PageHero
        eyebrow={service.eyebrow || "Service capability"}
        title={service.title}
        actions={(
          <>
            <Link href={`/contact?service=${encodeURIComponent(service.slug)}#project-brief`} className="button">
              Discuss {service.title}
            </Link>
            <Link href="/book#call-booking" className="button button-secondary">
              <CalendarDays size={18} aria-hidden="true" /> Book a free call
            </Link>
          </>
        )}
        aside={(
          <aside className={`studio-manifesto ${styles.detailPreview}`}>
            <ServiceVisual slug={service.slug} className={styles.detailVisual} />
            <ServiceIcon name={service.icon} size={34} />
            <p>{fit ? fit.delivery : service.summary}</p>
            <ul>
              {stages.map((stage, index) => (
                <li key={stage}>0{index + 1} · {stage}</li>
              ))}
            </ul>
          </aside>
        )}
      >
        {service.description || service.summary}
      </PageHero>

      <section className="section studio-section">
        <div className="shell">
          <div className="studio-heading">
            <h2 className="studio-title">What we deliver.</h2>
            <p>{service.summary}</p>
          </div>
          {fit && (
            <div className="studio-lanes">
              <article>
                <h3>Who it helps</h3>
                <p>{fit.audience}</p>
              </article>
              <article>
                <h3>What you receive</h3>
                <p>{fit.delivery}</p>
              </article>
              <article>
                <h3>First milestone</h3>
                <p>{fit.milestone}</p>
              </article>
            </div>
          )}
          {service.capabilities.length > 0 && (
            <div style={{ marginTop: "24px" }}>
              <h3>Core capabilities</h3>
              <ul className="studio-tags">
                {service.capabilities.map((capability) => (
                  <li key={capability}><Check size={14} aria-hidden="true" /> {capability}</li>
                ))}
              </ul>
            </div>
          )}
          <div style={{ marginTop: "28px" }}>
            <Link href="/services" className="text-link">
              <ArrowLeft size={16} aria-hidden="true" /> View all services
            </Link>
          </div>
        </div>
      </section>

      {sections.servicesCta.enabled && <div className={styles.closing}>
        <CTA title={sections.servicesCta.title} text={sections.servicesCta.text} variant="capabilities" />
      </div>}
      </div>
    </>
  );
}
