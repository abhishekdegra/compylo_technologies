import type { Metadata } from "next";
import { getActiveSocialLinks, getCompanySettings, getSavedPageCopy, type CompanySettings } from "@/lib/content";
import type { PublicProject, PublicService } from "@/lib/fallback-data";
import type { PublicSocialLink } from "@/lib/social";
import { absoluteUrl, getSiteUrl } from "@/lib/site";

export const SITE_BRAND_NAME = "Compylo Technologies";

export const pageSeoDefaults = {
  home: {
    path: "/",
    title: "Compylo Technologies | Software Company in Jaipur, India",
    useAbsoluteTitle: true,
    description:
      "Jaipur-based software company building websites, mobile apps, AI automation, cloud systems, product design and technical SEO for growing businesses.",
  },
  services: {
    path: "/services",
    title: "Software & Web Development Services",
    description:
      "Website design and development in Jaipur, mobile app development, AI automation, cloud and DevOps, product UX design and technical SEO services.",
  },
  work: {
    path: "/work",
    title: "Portfolio & Software Case Studies",
    description:
      "Explore web platforms, mobile apps and AI automation work by Compylo Technologies, built for performance, clarity and measurable business outcomes.",
  },
  about: {
    path: "/about",
    title: "About Our Jaipur Engineering Team",
    description:
      "Meet Compylo Technologies, a Jaipur-based software company combining product UX design, web and mobile engineering, cloud systems and clear delivery.",
  },
  team: {
    path: "/team",
    title: "Engineering, AI & Design Team",
    description:
      "Work directly with the software engineers, AI specialists, product designers and digital strategists at Compylo Technologies in Jaipur, India.",
  },
  careers: {
    path: "/careers",
    title: "Careers & Software Jobs in Jaipur",
    description:
      "Join Compylo Technologies in Jaipur or remotely. Explore engineering, Flutter mobile app, AI/ML, UI/UX design and digital marketing career roles.",
  },
  contact: {
    path: "/contact",
    title: "Contact Our Software Team in Jaipur",
    description:
      "Start a project with Compylo Technologies in Jaipur. Send a brief for website development, mobile apps, AI automation, cloud DevOps or UX design.",
  },
  book: {
    path: "/book",
    title: "Book a Free 30-Minute Discovery Call",
    description:
      "Schedule a free 30-minute consultation with Compylo Technologies in Jaipur to scope your website, mobile app, AI workflow or software architecture.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    description:
      "Read how Compylo Technologies collects, stores and protects information submitted through enquiries, discovery calls, newsletters and job forms.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Use",
    description:
      "Review the website terms of use for Compylo Technologies covering permitted site use, intellectual property, external links and contact details.",
  },
} as const;

export const serviceSeoOverrides: Record<string, { title: string; description: string }> = {
  "web-engineering": {
    title: "Website Design & Development Jaipur",
    description:
      "Custom website design and Next.js web platform development in Jaipur built for speed, accessibility, security, technical SEO and conversion growth.",
  },
  "mobile-applications": {
    title: "Mobile App Development Jaipur & India",
    description:
      "Cross-platform iOS and Android mobile app development using Flutter and React Native in Jaipur with dependable architecture and polished interfaces.",
  },
  "ai-automation": {
    title: "AI & Workflow Automation Solutions",
    description:
      "Applied AI systems, LLM workflows, intelligent search and internal copilots engineered by Compylo Technologies to automate repetitive operations safely.",
  },
  "cloud-devops": {
    title: "Cloud Architecture & DevOps Services",
    description:
      "Secure AWS cloud architecture, CI/CD release pipelines, Docker containers and observability engineered for reliable deployments and scale in India.",
  },
  "product-design": {
    title: "Product UX & UI Design Studio Jaipur",
    description:
      "Research-led UX strategy, information architecture, interactive prototypes and reusable design systems crafted for digital products built in Jaipur.",
  },
  "digital-growth": {
    title: "Digital Marketing, Meta Ads & SEO",
    description:
      "Full-funnel digital growth in Jaipur: Meta & Instagram ads, social media management, e-commerce store management, Google Ads, technical SEO & CRO.",
  },
};

function fitSeoDescription(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length >= 140 && clean.length <= 160) return clean;
  if (clean.length > 160) return `${clean.slice(0, 157).trimEnd()}...`;
  const padded = `${clean} Engineered by Compylo Technologies in Jaipur, India for clarity and reliable scale.`;
  return padded.length <= 160 ? padded : `${padded.slice(0, 157).trimEnd()}...`;
}

export async function buildPageMetadata(key: keyof typeof pageSeoDefaults): Promise<Metadata> {
  const defaults = pageSeoDefaults[key];
  const saved = key === "privacy" || key === "terms" ? null : await getSavedPageCopy(key);
  const titleText = saved?.seoTitle || defaults.title;
  const description = saved?.seoDescription || defaults.description;
  const canonical = absoluteUrl(defaults.path);
  const fullTitle = "useAbsoluteTitle" in defaults && defaults.useAbsoluteTitle
    ? titleText
    : titleText.includes(SITE_BRAND_NAME)
      ? titleText
      : `${titleText} | ${SITE_BRAND_NAME}`;

  return {
    title: "useAbsoluteTitle" in defaults && defaults.useAbsoluteTitle ? { absolute: titleText } : titleText,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_BRAND_NAME,
      url: canonical,
      title: fullTitle,
      description,
      images: [{ url: absoluteUrl("/opengraph-image.png"), width: 1200, height: 630, alt: `${SITE_BRAND_NAME} — Software Company in Jaipur, India` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [absoluteUrl("/opengraph-image.png")],
    },
  };
}

export function buildServiceMetadata(service: PublicService): Metadata {
  const override = Object.hasOwn(serviceSeoOverrides, service.slug) ? serviceSeoOverrides[service.slug] : null;
  const shortTitle = override?.title ?? service.title.slice(0, 36);
  const description = override?.description ?? fitSeoDescription(`${service.title}: ${service.summary}`);
  const canonical = absoluteUrl(`/services/${service.slug}`);
  const fullTitle = `${shortTitle} | ${SITE_BRAND_NAME}`;

  return {
    title: shortTitle,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_BRAND_NAME,
      url: canonical,
      title: fullTitle,
      description,
      images: [{ url: absoluteUrl("/opengraph-image.png"), width: 1200, height: 630, alt: `${service.title} — ${SITE_BRAND_NAME}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [absoluteUrl("/opengraph-image.png")],
    },
  };
}

export function buildProjectMetadata(project: PublicProject): Metadata {
  const shortTitle = project.title.length <= 36 ? project.title : `${project.title.slice(0, 33).trimEnd()}...`;
  const description = fitSeoDescription(`${project.title} (${project.industry}): ${project.summary}`);
  const canonical = absoluteUrl(`/work/${project.slug}`);
  const fullTitle = `${shortTitle} | ${SITE_BRAND_NAME}`;
  const ogImage = project.imageUrl ? absoluteUrl(project.imageUrl) : absoluteUrl("/opengraph-image.png");

  return {
    title: shortTitle,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_BRAND_NAME,
      url: canonical,
      title: fullTitle,
      description,
      images: [{ url: ogImage, width: 1000, height: 600, alt: `${project.title} — ${SITE_BRAND_NAME}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

function parseLocalityAddress(location: string) {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  return {
    "@type": "PostalAddress",
    addressLocality: parts[0] || "Jaipur",
    addressRegion: parts[1] || "Rajasthan",
    addressCountry: "IN",
  };
}

export function buildOrganizationEntities(
  company: CompanySettings,
  socialLinks: readonly Pick<PublicSocialLink, "url">[] = [],
) {
  const baseUrl = getSiteUrl();
  const sameAs = socialLinks.map((item) => item.url);
  const logoUrl = absoluteUrl("/brand/compylo-mark.svg");

  return [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: company.name,
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: logoUrl,
      },
      email: company.email,
      telephone: company.phone,
      address: parseLocalityAddress(company.location),
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: company.name,
      publisher: { "@id": `${baseUrl}/#organization` },
      inLanguage: "en-IN",
    },
  ];
}

export function buildHomeJsonLd(
  company: CompanySettings,
  socialLinks: readonly Pick<PublicSocialLink, "url">[] = [],
) {
  const baseUrl = getSiteUrl();
  const sameAs = socialLinks.map((item) => item.url);
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationEntities(company, socialLinks),
      {
        "@type": "ProfessionalService",
        "@id": `${baseUrl}/#localbusiness`,
        name: company.name,
        url: baseUrl,
        image: absoluteUrl("/opengraph-image.png"),
        logo: absoluteUrl("/brand/compylo-mark.svg"),
        email: company.email,
        telephone: company.phone,
        address: parseLocalityAddress(company.location),
        areaServed: [
          { "@type": "City", name: "Jaipur" },
          { "@type": "Country", name: "India" },
        ],
        ...(sameAs.length ? { sameAs } : {}),
      },
    ],
  };
}

export function buildBreadcrumbList(crumbs: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function buildServiceEntity(service: PublicService, url: string) {
  const baseUrl = getSiteUrl();
  return {
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.description || service.summary,
    url,
    provider: { "@id": `${baseUrl}/#organization` },
    areaServed: [
      { "@type": "City", name: "Jaipur" },
      { "@type": "Country", name: "India" },
    ],
  };
}

export function buildProjectEntity(project: PublicProject, url: string) {
  const baseUrl = getSiteUrl();
  return {
    "@type": "CreativeWork",
    name: project.title,
    description: project.description || project.summary,
    genre: project.industry,
    url,
    creator: { "@id": `${baseUrl}/#organization` },
    ...(project.imageUrl ? { image: absoluteUrl(project.imageUrl) } : {}),
  };
}

export async function getInnerPageJsonLd({
  crumbs,
  extraEntities = [],
}: {
  crumbs: { name: string; path: string }[];
  extraEntities?: Record<string, unknown>[];
}) {
  const [company, socialLinks] = await Promise.all([
    getCompanySettings(),
    getActiveSocialLinks(),
  ]);
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationEntities(company, socialLinks),
      buildBreadcrumbList(crumbs),
      ...extraEntities,
    ],
  };
}
