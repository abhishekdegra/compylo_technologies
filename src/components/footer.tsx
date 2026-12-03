import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { SocialIcon } from "@/components/social-icon";
import { getCompanySettings, getServices } from "@/lib/content";
import { getVisibleSocialLinks } from "@/lib/social";
import { getWebsiteSections, publicNavigation } from "@/lib/website-settings";

export async function Footer() {
  const [company, services, sections] = await Promise.all([getCompanySettings(), getServices(), getWebsiteSections()]);
  const { links } = publicNavigation(sections.navigation);
  const serviceLink = links.find(({ href }) => href === "/services");
  const companyLinks = links.filter(({ href }) => href !== "/services");
  const socialLinks = getVisibleSocialLinks(company);
  return (
    <footer className="site-footer">
      <div className="footer-orbit" aria-hidden="true" />
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Logo />
          {sections.footerIntro.enabled && <p>{sections.footerIntro.text}</p>}
          {socialLinks.length > 0 && (
            <div className="social-links" aria-label="Social media">
              {socialLinks.map(({ platform, label, url }) => (
                <a key={platform} href={url} target="_blank" rel="noreferrer" className="social-link" aria-label={`Compylo on ${label}`} title={label}>
                  <SocialIcon platform={platform} size={18} />
                </a>
              ))}
            </div>
          )}
        </div>
        {serviceLink && sections.servicesCatalogue.enabled && services.length > 0 && <nav aria-label="Footer services">
          <p className="footer-label">{serviceLink.label}</p>
          <ul>{services.map(({ id, slug, title }) => <li key={id}><Link href={`/services#${slug}`}>{title}</Link></li>)}</ul>
        </nav>}
        {companyLinks.length > 0 && <nav aria-label="Footer company">
          <p className="footer-label">Company</p>
          <ul>{companyLinks.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul>
        </nav>}
        <div className="footer-contact">
          <p className="footer-label">Let&apos;s talk</p>
          <a href={`mailto:${company.email}`}><Mail size={16} />{company.email}</a>
          <a href={`tel:${company.phoneHref}`}><Phone size={16} />{company.phone}</a>
          <span><MapPin size={16} />{company.location}</span>
          {sections.newsletter.enabled && <><p className="footer-label newsletter-label">{sections.newsletter.title}</p><NewsletterForm /></>}
        </div>
      </div>
      <div className="shell footer-bottom">
        <p>© {new Date().getFullYear()} Compylo Technologies. All rights reserved.</p>
        <div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/admin">Admin</Link></div>
      </div>
    </footer>
  );
}
