import Link from "next/link";
import { ArrowDown, ArrowUpRight, Binary, Code2, Eye, Handshake, Layers3, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { CTA } from "@/components/cta";
import { WorkHandoffs } from "./work-handoffs";
import { getPageCopy } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";
import styles from "./about.module.css";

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
  const principles = sections.aboutValues.items.flatMap((item, index) => item.enabled ? [{ ...item, Icon: valueIcons[index], index }] : []);

  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={`shell ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={`eyebrow ${styles.eyebrow}`}>{page.eyebrow}</p>
            <h1 id="about-title">{page.headline}{page.accent && <> <span>{page.accent}</span></>}</h1>
            <p className={styles.lead}>{page.description}</p>
            <div className={styles.actions}>
              {sections.aboutStory.enabled && <a href="#how-we-build" className={`button ${styles.primary}`}>How we build <ArrowDown size={17} aria-hidden="true" /></a>}
              <Link href="/team" className={`button ${styles.secondary}`}>Meet the team <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
          <figure className={styles.studio}>
            <div className={styles.blueprint} aria-hidden="true">
              <span className={styles.radarPulse} />
              <span className={styles.orbit}>
                <i className={styles.orbitDot} />
              </span>
              <span className={styles.orbitInner}>
                <i className={styles.orbitDotAlt} />
              </span>
              <div className={styles.assembly}>
                <div className={`${styles.layer} ${styles.foundation}`} />
                <div className={`${styles.layer} ${styles.middle}`} />
                <div className={`${styles.layer} ${styles.surface}`}><Code2 size={58} strokeWidth={1.25} /></div>
              </div>
              <span className={`${styles.blueprintTag} ${styles.tagTop}`}>Architecture</span>
              <span className={`${styles.blueprintTag} ${styles.tagBottom}`}>Production</span>
            </div>
            <figcaption>
              <blockquote>Software should make the work simpler.</blockquote>
              <p><span className={styles.liveDot} aria-hidden="true" /><MapPin size={15} aria-hidden="true" /> Founded in Jaipur, 2026</p>
            </figcaption>
          </figure>
        </div>
      </section>
      {sections.aboutStory.enabled && <WorkHandoffs {...sections.aboutStory} />}
      {sections.aboutValues.enabled && principles.length > 0 && <section id="about-principles" className={styles.principles} aria-labelledby="about-principles-title">
        <div className={`shell ${styles.principlesGrid}`}>
          <h2 id="about-principles-title">{sections.aboutValues.title}</h2>
          <ul className={styles.principlesList} role="list">
            {principles.map(({ Icon, index, title, text }) => (
              <li key={index}>
                <span className={styles.principleIcon}><Icon size={22} strokeWidth={1.65} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>}
      {sections.aboutCta.enabled && <CTA title={sections.aboutCta.title} text={sections.aboutCta.text} />}
    </>
  );
}
