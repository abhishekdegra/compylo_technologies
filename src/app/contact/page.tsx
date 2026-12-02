import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { FragmentScroll } from "@/components/fragment-scroll";
import { getCompanySettings, getPageCopy, getPublicMetadata, getServices } from "@/lib/content";
import { visibleProjectPaths } from "@/lib/project-paths";
import { getWebsiteSections } from "@/lib/website-settings";

const defaultMetadata: Metadata = { title: "Contact", description: "Talk to Compylo Technologies about your web, mobile, AI, cloud or digital product project." };

export function generateMetadata() {
  return getPublicMetadata("contact", defaultMetadata);
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [page, company, services, query, sections] = await Promise.all([
    getPageCopy("contact", { slug: "contact", eyebrow: "Contact", headline: "Let’s make the next move", accent: "a clear one.", description: "Share the challenge, the idea or even the rough outline. We’ll help you turn it into a practical next step." }),
    getCompanySettings(),
    getServices(),
    searchParams,
    getWebsiteSections(),
  ]);
  const service = services.find(({ slug }) => slug === query.service);
  const goal = visibleProjectPaths(sections.servicesGuide).find(({ id }) => id === query.goal);

  return (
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
          {company.linkedin && <li><a href={company.linkedin} target="_blank" rel="noreferrer"><Linkedin aria-hidden="true" /><span><small>Follow us</small><strong>LinkedIn</strong></span></a></li>}
        </ul>}
      </div>
    </section>
  );
}
