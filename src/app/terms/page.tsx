import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";

export function generateMetadata() {
  return buildPageMetadata("terms");
}

export default async function TermsPage() {
  const structuredData = await getInnerPageJsonLd({
    crumbs: [{ name: "Home", path: "/" }, { name: "Terms of Use", path: "/terms" }],
  });
  return <><JsonLd data={structuredData} /><PageHero eyebrow="Legal" title="Terms of use.">The basic terms for using the Compylo Technologies website.</PageHero><section className="section"><article className="shell legal"><p>Last updated: 26 November 2026</p><h2>Website use</h2><p>This website provides general information about Compylo Technologies and its services. You may use it for lawful purposes and may not attempt to disrupt, misuse or gain unauthorised access to the website or its systems.</p><h2>No professional commitment</h2><p>Website content and initial conversations do not create a client relationship or project commitment. Services, scope, fees, timelines, ownership and confidentiality are agreed separately in writing.</p><h2>Intellectual property</h2><p>Unless otherwise stated, the website&apos;s design, copy, graphics and code are owned by or licensed to Compylo Technologies and may not be reproduced without permission.</p><h2>Accuracy and availability</h2><p>We work to keep information accurate and the website available, but do not guarantee uninterrupted access or that all content will always be complete or current.</p><h2>External links</h2><p>Links to third-party services are provided for convenience. Compylo Technologies is not responsible for their content, availability or privacy practices.</p><h2>Contact</h2><p>Questions about these terms can be sent to support@compylotechnologies.in.</p></article></section></>;
}
