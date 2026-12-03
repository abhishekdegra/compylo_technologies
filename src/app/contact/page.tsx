import Link from "next/link";
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { FragmentScroll } from "@/components/fragment-scroll";
import { JsonLd } from "@/components/json-ld";
import { SocialIcon } from "@/components/social-icon";
import { getCompanySettings, getPageCopy, getServices } from "@/lib/content";
import { visibleProjectPaths } from "@/lib/project-paths";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getVisibleSocialLinks } from "@/lib/social";
import { getWebsiteSections } from "@/lib/website-settings";

export function generateMetadata() {
  return buildPageMetadata("contact");
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [page, company, services, query, sections, structuredData] = await Promise.all([
    getPageCopy("contact", { slug: "contact", eyebrow: "Contact", headline: "Let’s make the next move", accent: "a clear one.", description: "Share the challenge, the idea or even the rough outline. We’ll help you turn it into a practical next step." }),
    getCompanySettings(),
    getServices(),
    searchParams,
    getWebsiteSections(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }] }),
  ]);
  const service = services.find(({ slug }) => slug === query.service);
  const goal = visibleProjectPaths(sections.servicesGuide).find(({ id }) => id === query.goal);
  const socialLinks = getVisibleSocialLinks(company);

  return (
    <>
      <JsonLd data={structuredData} />
      <section className="studio-contact">
      <div className="shell form-page-grid">
        <div className="studio-contact-copy">
          <p className="eyebrow light">{page.eyebrow}</p>
          <h1>{page.headline} {page.accent && <span>{page.accent}</span>}</h1>
          <p className="lead">{page.description}</p>
          <div className="studio-contact-actions">
            <a href="#project-brief" className="button studio-contact-jump">Write a brief</a>
            <Link href="/book" className="button button-secondary"><CalendarDays size={18} aria-hidden="true" /> Book a free call</Link>
          </div>
        </div>
        <div id="project-brief">
          <FragmentScroll id="project-brief" />
          <ContactForm key={`${service?.id ?? "general"}-${goal?.id ?? "general"}`} serviceTitles={services.map(({ title }) => title)} defaultService={service?.title}
            projectGoal={goal && { title: goal.title, prompt: goal.prompt }} />
        </div>
        {sections.contactChannels.enabled && <ul className="studio-channels" aria-label="Other ways to reach us">
          <li><a href={`mailto:${company.email}`}><Mail aria-hidden="true" /><span><small>Email us</small><strong>{company.email}</strong></span></a></li>
          <li><a href={`tel:${company.phoneHref}`}><Phone aria-hidden="true" /><span><small>Call us</small><strong>{company.phone}</strong></span></a></li>
          <li><div><MapPin aria-hidden="true" /><span><small>Based in</small><strong>{company.location}</strong></span></div></li>
          {socialLinks.length > 0 && (
            <li className="studio-social-item">
              <div className="studio-social-card">
                <small>Follow us</small>
                <div className="studio-social-links">
                  {socialLinks.map(({ platform, label, url }) => (
                    <a key={platform} href={url} target="_blank" rel="noreferrer" aria-label={`Compylo on ${label}`} title={label}>
                      <SocialIcon platform={platform} size={17} />
                    </a>
                  ))}
                </div>
              </div>
            </li>
          )}
        </ul>}
      </div>
      </section>
    </>
  );
}
