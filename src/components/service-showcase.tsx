"use client";

import Link from "next/link";
import { Check, Plus, Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { ContactForm } from "@/components/contact-form";
import { ServiceIcon } from "@/components/service-icon";
import { CapabilityArtwork } from "@/components/capability-artwork";
import type { PublicService } from "@/lib/fallback-data";

type ShowcaseService = Pick<PublicService, "id" | "title" | "slug" | "eyebrow" | "summary" | "icon" | "accent" | "capabilities">;

export function ServiceShowcase({ services, showDetailsLink = true }: { services: ShowcaseService[]; showDetailsLink?: boolean }) {
  const [selected, setSelected] = useState<ShowcaseService | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function openService(service: ShowcaseService, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(service);
    dialog.current?.showModal();
  }

  function closeService() {
    dialog.current?.close();
  }

  return (
    <>
      <div className="capability-grid">
        {services.map((service, index) => (
          <div key={service.id} className={`capability-slot${index < 2 ? " capability-feature-slot" : ""}`} data-ambient-motion>
            {/* Browser form helpers may add attributes before this control hydrates. */}
            <button
              type="button"
              data-accent={service.accent}
              className={`capability-card${index < 2 ? " capability-feature" : ""}`}
              onClick={(event) => openService(service, event.currentTarget)}
              aria-label={`Start a project for ${service.title}`}
              aria-describedby={`capability-summary-${service.id}`}
              aria-haspopup="dialog"
              suppressHydrationWarning
            >
              <CapabilityArtwork slug={service.slug} icon={service.icon} />
              <span className="capability-copy">
                {service.eyebrow && <small>{service.eyebrow}</small>}
                <strong>{service.title}</strong>
                <span id={`capability-summary-${service.id}`}>{service.summary}</span>
              </span>
              <span className="capability-action">
                Start a project
                <span aria-hidden="true"><Plus size={17} /></span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="service-dialog"
        aria-label={selected ? `${selected.title} enquiry` : "Service enquiry"}
        onClick={(event) => { if (event.target === event.currentTarget) closeService(); }}
        onClose={() => {
          setSelected(null);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className="service-modal">
          <button type="button" className="service-modal-close" onClick={closeService} aria-label="Close enquiry form" suppressHydrationWarning>
            <X size={20} aria-hidden="true" />
          </button>
          {selected && (
            <>
              <aside className="service-modal-aside" data-accent={selected.accent}>
                <span className="service-modal-orb" aria-hidden="true"><ServiceIcon name={selected.icon} size={42} /></span>
                <p><Sparkles size={14} aria-hidden="true" /> Selected capability</p>
                <h2>{selected.title}</h2>
                <span className="service-modal-summary">{selected.summary}</span>
                <ul>
                  {selected.capabilities.slice(0, 4).map((capability) => (
                    <li key={capability}><Check size={15} aria-hidden="true" /> {capability}</li>
                  ))}
                </ul>
                {showDetailsLink && <Link href={`/services#${selected.slug}`} onNavigate={closeService}>Explore this capability</Link>}
              </aside>
              <div className="service-modal-form">
                <ContactForm key={selected.id} serviceTitles={services.map(({ title }) => title)} defaultService={selected.title} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
