import { CalendarClock, Check, MessageCircle, ShieldCheck } from "lucide-react";
import { AppointmentForm } from "@/components/appointment-form";
import { FragmentScroll } from "@/components/fragment-scroll";
import { JsonLd } from "@/components/json-ld";
import { getPageCopy, getServices } from "@/lib/content";
import { buildPageMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { getWebsiteSections } from "@/lib/website-settings";
import { firstAppointmentDate, nextAppointmentDates } from "@/lib/booking";

export function generateMetadata() {
  return buildPageMetadata("book");
}

export default async function BookPage() {
  const [page, sections, services, structuredData] = await Promise.all([
    getPageCopy("book", { slug: "book", eyebrow: "Free discovery call", headline: "Thirty minutes.", accent: "Zero hard sell.", description: "Bring the goal, the blocker or the half-formed idea. We’ll help clarify the opportunity and the most sensible next step." }),
    getWebsiteSections(),
    getServices(),
    getInnerPageJsonLd({ crumbs: [{ name: "Home", path: "/" }, { name: "Book a Call", path: "/book" }] }),
  ]);
  return (
    <>
      <JsonLd data={structuredData} />
      <section className="page-hero booking-page" aria-labelledby="booking-title">
      <div className="shell form-page-grid">
        <div className="page-hero-copy">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1 id="booking-title">{page.headline} {page.accent && <span className="text-accent">{page.accent}</span>}</h1>
          <div className="lead">{page.description}</div>
          <div className="page-hero-actions">
            <a href="#call-booking" className="button"><CalendarClock size={18} aria-hidden="true" /> Choose a time</a>
          </div>
        </div>
        <div id="call-booking">
          <FragmentScroll id="call-booking" />
          <AppointmentForm
            serviceTitles={services.map(({ title }) => title)}
            minDate={firstAppointmentDate()}
            quickDates={nextAppointmentDates(6)}
          />
        </div>
        {sections.bookingAgenda.enabled && <aside className="booking-agenda">
          <p className="eyebrow">What to expect</p><h2>{sections.bookingAgenda.title}</h2>
          <div className="contact-methods">
            <div className="contact-method"><span><MessageCircle size={18} /></span><div><small>First</small><strong>Your context and the outcome you want</strong></div></div>
            <div className="contact-method"><span><Check size={18} /></span><div><small>Then</small><strong>Constraints, options and practical trade-offs</strong></div></div>
            <div className="contact-method"><span><CalendarClock size={18} /></span><div><small>Finally</small><strong>A clear recommendation for what comes next</strong></div></div>
            <div className="contact-method"><span><ShieldCheck size={18} /></span><div><small>Always</small><strong>Your information stays confidential</strong></div></div>
          </div>
        </aside>}
      </div>
      </section>
    </>
  );
}
