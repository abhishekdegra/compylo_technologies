"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, FileText, LayoutDashboard, Monitor, Smartphone } from "lucide-react";
import type { WebsiteSection } from "@/lib/website-sections";
import type { WorkExampleKind } from "@/lib/work-examples";
import { FragmentScroll } from "@/components/fragment-scroll";
import styles from "@/app/work/concepts.module.css";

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
    section.items[index]?.enabled ? [{ ...concept, copy: section.items[index] }] : [],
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
      <div className={styles.conceptStage} data-kind={kind}>
        <div className={styles.conceptCaption} aria-live="polite">
          <h3>{copy.title}</h3><p>{copy.text}</p>
        </div>
        <div className={styles.preview} key={kind}>
          <Preview />
        </div>
        <div className={styles.stageFooter}>
          {serviceSlugs.includes(service) && <Link className={styles.projectLink} href={`/contact?service=${encodeURIComponent(service)}#project-brief`}>Discuss a similar project <ArrowUpRight size={16} aria-hidden="true" /></Link>}
          <p>These example interfaces use sample data.</p>
        </div>
      </div>
      <noscript>
        {available.filter(({ kind: value }) => value !== kind).map(({ kind: value, copy, service }) => (
          <div className={styles.fallback} key={value}>
            <div><h3>{copy.title}</h3><p>{copy.text}</p></div>
            {serviceSlugs.includes(service) && <a href={`/contact?service=${encodeURIComponent(service)}#project-brief`}>Discuss a similar project</a>}
          </div>
        ))}
      </noscript>
    </section>
  );
}

function WebsitePreview() {
  const [step, setStep] = useState<"preview" | "enquiry" | "complete">("preview");
  const [projectType, setProjectType] = useState("");
  const projectSelect = useRef<HTMLSelectElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (step === "enquiry") projectSelect.current?.focus({ preventScroll: true });
    if (step === "complete") primary.current?.focus({ preventScroll: true });
  }, [step]);

  return (
    <div className={styles.browser}>
      <div className={styles.browserBar}><span aria-hidden="true"><i /><i /><i /></span><span>Terra Studio</span></div>
      <div className={styles.architecture} data-step={step}>
        <Image src="/work/sandstone-residence.webp" alt="" fill sizes="(max-width: 760px) calc(100vw - 52px), (max-width: 1300px) 54vw, 690px" />
        <form className={styles.architectureCopy} onSubmit={(event) => {
          event.preventDefault();
          if (step === "enquiry") setStep("complete");
        }}>
          <strong>{step === "enquiry" ? "Tell us about your space." : step === "complete" ? "Enquiry preview complete." : "Spaces that belong."}</strong>
          {step === "enquiry" && <>
            <p>First, pick the kind of space you’re planning.</p>
            <select ref={projectSelect} aria-label="Demo project type" value={projectType} onChange={(event) => setProjectType(event.target.value)} required>
              <option value="" disabled>Choose a project type</option>
              <option>New build</option><option>Renovation</option><option>Interiors</option>
            </select>
          </>}
          <span className="sr-only" role="status">{step === "complete" ? `${projectType} selected. No enquiry was sent.` : ""}</span>
          {step === "complete" && <p>{projectType} selected. No enquiry was sent.</p>}
          <button ref={primary} type={step === "enquiry" ? "submit" : "button"} onClick={() => {
            if (step === "preview") setStep("enquiry");
            if (step === "complete") { setProjectType(""); setStep("preview"); }
          }} suppressHydrationWarning>
            {step === "enquiry" ? "Preview enquiry" : step === "complete" ? "Back to preview" : "Try the enquiry flow"}
            {step !== "complete" && <ArrowRight size={16} aria-hidden="true" />}
          </button>
          {step === "enquiry" && <button className={styles.back} type="button" onClick={() => { setStep("preview"); primary.current?.focus(); }} suppressHydrationWarning>Back to preview</button>}
        </form>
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
      <div className={styles.phone}>
        <div className={styles.phoneHeader}><span className={styles.appIcon}><CalendarDays size={19} aria-hidden="true" /></span><div><strong>Daymark</strong><span>Booking preview</span></div></div>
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
        <button type="button" onClick={() => setConfirmed(!confirmed)} suppressHydrationWarning>
          {confirmed ? <><Check size={15} aria-hidden="true" /> Reset preview</> : "Confirm demo slot"}
        </button>
        <span className="sr-only" role="status">{confirmed ? `Demo slot confirmed at ${slot}. No real booking was made.` : ""}</span>
        <p className={styles.bookingNote}>{confirmed ? "No real booking was made." : "From available to booked."}</p>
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
  const visibleTasks = reviewOnly ? tasks.filter(({ status }) => status === "Needs review") : tasks;
  return (
    <div className={styles.operationsDemo}>
      <div className={styles.operationsTop}><LayoutDashboard size={19} aria-hidden="true" /><strong>Review queue</strong></div>
      <div className={styles.operationsFilters} role="group" aria-label="Filter demo tasks">
        <button type="button" aria-pressed={!reviewOnly} onClick={() => setReviewOnly(false)} suppressHydrationWarning>All tasks</button>
        <button type="button" aria-pressed={reviewOnly} onClick={() => setReviewOnly(true)} suppressHydrationWarning>Needs review</button>
      </div>
      <p className="sr-only" role="status">{visibleTasks.length} sample tasks shown</p>
      <ul role="list">
        {visibleTasks.map(({ title, status }) => (
          <li key={title}><span><FileText size={16} aria-hidden="true" />{title}</span><span data-ready={status === "Ready"}>{status}</span></li>
        ))}
      </ul>
    </div>
  );
}
