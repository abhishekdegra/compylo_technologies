"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, LayoutDashboard, Monitor, Smartphone } from "lucide-react";
import type { WebsiteSection } from "@/lib/website-sections";
import type { WorkExampleKind } from "@/lib/work-examples";
import { FragmentScroll } from "@/components/fragment-scroll";
import styles from "@/app/work/work.module.css";

const concepts = [
  { kind: "website", label: "Website", icon: Monitor, service: "web-engineering", preview: WebsitePreview },
  { kind: "mobile", label: "Booking app", icon: Smartphone, service: "mobile-applications", preview: BookingPreview },
  { kind: "operations", label: "Operations", icon: LayoutDashboard, service: "ai-automation", preview: OperationsPreview },
] as const;

export function WorkConcepts({ section, serviceSlugs, initialConcept, id = "work-examples" }: {
  section: WebsiteSection;
  serviceSlugs: string[];
  initialConcept?: WorkExampleKind;
  id?: string;
}) {
  const [choice, choose] = useState(initialConcept);
  const name = useId();
  const available = concepts.flatMap((concept, index) =>
    section.items[index].enabled ? [{ ...concept, copy: section.items[index] }] : [],
  );
  const selected = available.find(({ kind }) => kind === choice) ?? available[0];
  if (!selected) return null;
  const { copy, kind, preview: Preview, service } = selected;

  return (
    <section className={styles.concepts} id={id} aria-labelledby="concept-title">
      <FragmentScroll id={id} />
      <div className={styles.conceptIntro}>
        <p className={`eyebrow ${styles.conceptEyebrow}`}>Illustrative concept</p>
        <h2 id="concept-title">{section.title}</h2>
        <p>{section.text}</p>
        <p>These example interfaces use sample data.</p>
      </div>
      <fieldset className={styles.conceptTabs}>
        <legend className="sr-only">Choose an interactive concept</legend>
        {available.map(({ kind: value, icon: Icon, label }) => (
          <label key={value}>
            <input className="sr-only" type="radio" name={name} checked={kind === value} onChange={() => choose(value)} />
            <span><Icon size={17} aria-hidden="true" />{label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.conceptStage} data-kind={kind} key={kind}>
        <Preview />
      </div>
      <div className={styles.conceptCaption}>
        <div aria-live="polite"><h3>{copy.title}</h3><p>{copy.text}</p></div>
        {serviceSlugs.includes(service) && <Link href={`/contact?service=${encodeURIComponent(service)}#project-brief`}>Discuss a similar project <ArrowUpRight size={16} aria-hidden="true" /></Link>}
      </div>
      <noscript>
        {available.filter(({ kind: value }) => value !== kind).map(({ kind: value, copy, service }) => (
          <div className={styles.conceptCaption} key={value}>
            <div><h3>{copy.title}</h3><p>{copy.text}</p></div>
            {serviceSlugs.includes(service) && <a href={`/contact?service=${encodeURIComponent(service)}#project-brief`}>Discuss a similar project</a>}
          </div>
        ))}
      </noscript>
    </section>
  );
}

function WebsitePreview() {
  const [enquiry, setEnquiry] = useState(false);
  return (
    <div className={styles.browser}>
      <div className={styles.browserBar}><span aria-hidden="true"><i /><i /><i /></span><span>Terra Studio</span></div>
      <div className={styles.architecture}>
        <Image src="/work/sandstone-residence.webp" alt="" fill sizes="(max-width: 800px) 90vw, 570px" />
        <div className={styles.architectureCopy}>
          <strong>{enquiry ? "Tell us about your space." : "Spaces that belong."}</strong>
          {enquiry && <p>First, pick the kind of space you’re planning.</p>}
          {enquiry && (
            <select aria-label="Demo project type" defaultValue="">
              <option value="" disabled>Choose a project type</option>
              <option>New build</option><option>Renovation</option><option>Interiors</option>
            </select>
          )}
          <button type="button" onClick={() => setEnquiry(!enquiry)}>{enquiry ? "Back to preview" : "Try the enquiry flow"}</button>
        </div>
      </div>
    </div>
  );
}

const slots = ["10:30", "13:00", "16:15"];

function BookingPreview() {
  const [slot, setSlot] = useState(slots[0]);
  const [confirmed, setConfirmed] = useState(false);
  const slotGroup = useId();
  return (
    <div className={styles.bookingDemo}>
      <div className={styles.bookingIntro}><CalendarDays size={25} aria-hidden="true" /><strong>From available to booked.</strong></div>
      <div className={styles.phone}>
        <div className={styles.phoneHeader}><strong>Daymark</strong><span>Booking preview</span></div>
        <progress className={styles.bookingProgress} aria-label="Booking preview progress" max={2} value={confirmed ? 2 : 1} />
        <p className={styles.phoneTitle}>{confirmed ? `Preview booked for ${slot}` : "Pick a time"}</p>
        <fieldset className={styles.slots} disabled={confirmed}>
          <legend className="sr-only">Preview time slots</legend>
          {slots.map((time) => (
            <label key={time}>
              <input className="sr-only" name={slotGroup} type="radio" checked={time === slot} onChange={() => setSlot(time)} />
              <span>{time}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" onClick={() => setConfirmed(!confirmed)}>
          {confirmed ? <><Check size={15} aria-hidden="true" /> Reset preview</> : "Confirm demo slot"}
        </button>
        <span className="sr-only" role="status">{confirmed ? `Demo slot confirmed at ${slot}. No real booking was made.` : ""}</span>
      </div>
    </div>
  );
}

const tasks = [
  { title: "Supplier agreement", status: "Needs review" },
  { title: "Onboarding checklist", status: "Ready" },
  { title: "Launch brief", status: "Needs review" },
];

function OperationsPreview() {
  const [reviewOnly, setReviewOnly] = useState(false);
  return (
    <div className={styles.operationsDemo}>
      <div className={styles.operationsTop}><LayoutDashboard size={18} aria-hidden="true" /><strong>Review queue</strong></div>
      <div className={styles.operationsFilters} aria-label="Filter demo tasks">
        <button type="button" aria-pressed={!reviewOnly} onClick={() => setReviewOnly(false)}>All tasks</button>
        <button type="button" aria-pressed={reviewOnly} onClick={() => setReviewOnly(true)}>Needs review</button>
      </div>
      <ul aria-live="polite">
        {tasks.filter(({ status }) => !reviewOnly || status === "Needs review").map(({ title, status }) => (
          <li key={title}><span>{title}</span><span data-ready={status === "Ready"}>{status}</span></li>
        ))}
      </ul>
    </div>
  );
}
