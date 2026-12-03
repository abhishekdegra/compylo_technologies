import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";

export function generateMetadata() {
  return buildPageMetadata("privacy");
}

export default async function PrivacyPage() {
  const structuredData = await getInnerPageJsonLd({
    crumbs: [{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy" }],
  });
  return <><JsonLd data={structuredData} /><PageHero eyebrow="Legal" title="Privacy policy.">How Compylo Technologies handles information submitted through this website.</PageHero><section className="section"><article className="shell legal"><p>Last updated: 26 November 2026</p><h2>Information we collect</h2><p>We collect the information you choose to provide through contact, appointment, newsletter and career application forms. This may include your name, contact details, company, project context and résumé.</p><h2>How we use it</h2><p>We use submitted information to respond to enquiries, arrange calls, assess job applications, provide requested updates and maintain the security and operation of the website.</p><h2>Storage and retention</h2><p>Information is stored in access-controlled systems and retained only for as long as reasonably needed for the purpose it was collected, legal obligations and legitimate business records.</p><h2>Sharing</h2><p>We do not sell personal information. We may use carefully selected service providers for hosting, email, storage or operations where necessary, subject to appropriate confidentiality and security measures.</p><h2>Your choices</h2><p>You may request access, correction or deletion of your personal information by emailing support@compylotechnologies.in. Newsletter subscribers may opt out at any time.</p><h2>Contact</h2><p>Questions about this policy can be sent to support@compylotechnologies.in.</p></article></section></>;
}
