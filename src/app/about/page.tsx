import Link from "next/link";
import { Binary, Eye, Handshake, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { CTA } from "@/components/cta";
import { WorkHandoffs } from "./work-handoffs";
import { getPageCopy } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";

export function generateMetadata() {
  return buildPageMetadata("about");
}

const valueIcons = [Eye, ShieldCheck, Handshake, Layers3, Sparkles, Binary];

export default async function AboutPage() {
  const [page, sections, structuredData] = await Promise.all([
    getPageCopy("about", { slug: "about", eyebrow: "About Compylo", headline: "Ambitious technology, built with", accent: "good judgment.", description: "We are a Jaipur-based team of engineers, designers and strategists building reliable digital products for businesses ready to grow." }),
    getWebsiteSections(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "About", path: "/about" }] }),
  ]);
  return (
    <>
      <JsonLd data={structuredData} />
      <PageHero theme="about" eyebrow={page.eyebrow} title={<>{page.headline} {page.accent && <span className="text-accent">{page.accent}</span>}</>}
        actions={<>{sections.aboutStory.enabled && <a href="#how-we-build" className="button">How we build</a>}<Link href="/team" className="button button-secondary">Meet the team</Link></>}
        aside={<figure className="studio-manifesto"><Layers3 size={34} aria-hidden="true" /><blockquote>Software should make the work simpler.</blockquote><figcaption>Compylo Technologies · Founded in Jaipur, 2026</figcaption></figure>}>
        {page.description}
      </PageHero>
      {sections.aboutStory.enabled && <WorkHandoffs {...sections.aboutStory} />}
      {sections.aboutValues.enabled && <section className="section studio-dark">
        <div className="shell">
          <h2 className="studio-title">{sections.aboutValues.title}</h2>
          <div className="studio-lanes">
            {valueIcons.map((Icon, index) => {
              const item = sections.aboutValues.items[index];
              return item.enabled && <article key={index}><Icon size={23} aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></article>;
            })}
          </div>
        </div>
      </section>}
      {sections.aboutCta.enabled && <CTA title={sections.aboutCta.title} text={sections.aboutCta.text} />}
    </>
  );
}
