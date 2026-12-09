"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Pause, Play, Sparkles, X } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { ContactForm } from "@/components/contact-form";
import { ServiceIcon } from "@/components/service-icon";
import { CapabilityArtwork } from "@/components/capability-artwork";
import type { PublicService } from "@/lib/fallback-data";

type ShowcaseService = Pick<PublicService, "id" | "title" | "slug" | "eyebrow" | "summary" | "icon" | "accent" | "capabilities">;

export function ServiceShowcase({ services, showDetailsLink = true }: { services: ShowcaseService[]; showDetailsLink?: boolean }) {
  const [selected, setSelected] = useState<ShowcaseService | null>(null);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pointerFrame = useRef(0);
  const pendingPointer = useRef<{ element: HTMLButtonElement; x: number; y: number } | null>(null);

  useEffect(() => () => {
    if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
  }, []);

  function openService(service: ShowcaseService, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(service);
    dialog.current?.showModal();
  }

  function closeService() {
    dialog.current?.close();
  }

  function trackSpotlight(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;
    pendingPointer.current = { element: event.currentTarget, x: event.clientX, y: event.clientY };
    if (pointerFrame.current) return;
    pointerFrame.current = window.requestAnimationFrame(() => {
      pointerFrame.current = 0;
      const sample = pendingPointer.current;
      if (!sample || !sample.element.isConnected) return;
      const rect = sample.element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = sample.x - rect.left;
      const py = sample.y - rect.top;
      const x = (px / rect.width) * 100;
      const y = (py / rect.height) * 100;
      sample.element.style.setProperty("--sx", `${px.toFixed(1)}px`);
      sample.element.style.setProperty("--sy", `${py.toFixed(1)}px`);
      sample.element.style.setProperty("--rx", `${(((y - 50) / 50) * -2.2).toFixed(2)}deg`);
      sample.element.style.setProperty("--ry", `${(((x - 50) / 50) * 2.2).toFixed(2)}deg`);
    });
  }

  function resetSpotlight(event: PointerEvent<HTMLButtonElement>) {
    if (pendingPointer.current?.element === event.currentTarget) {
      pendingPointer.current = null;
      if (pointerFrame.current) {
        window.cancelAnimationFrame(pointerFrame.current);
        pointerFrame.current = 0;
      }
    }
    event.currentTarget.style.removeProperty("--rx");
    event.currentTarget.style.removeProperty("--ry");
  }

  return (
    <>
      <div className="capability-showcase" data-motion-paused={paused || undefined}>
        <div className="capability-controls">
          <button
            type="button"
            className="capability-motion-toggle"
            aria-label={paused ? "Play capability card animations" : "Pause capability card animations"}
            onClick={() => setPaused((value) => !value)}
            suppressHydrationWarning
          >
            {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
            <span>{paused ? "Play motion" : "Pause motion"}</span>
          </button>
        </div>

        <div className="capability-grid">
          {services.map((service, index) => {
            const isFeature = index < 2;
            const visibleTags = service.capabilities.slice(0, isFeature ? 3 : 2);
            return (
              <div
                key={service.id}
                className={`capability-slot${isFeature ? " capability-feature-slot" : ""}`}
                style={{ "--card-index": index } as CSSProperties}
                data-ambient-motion
              >
                {/* Browser form helpers may add attributes before this control hydrates. */}
                <button
                  type="button"
                  data-accent={service.accent}
                  className={`capability-card${isFeature ? " capability-feature" : ""}`}
                  onClick={(event) => openService(service, event.currentTarget)}
                  onPointerMove={trackSpotlight}
                  onPointerLeave={resetSpotlight}
                  aria-label={`Start a project for ${service.title}`}
                  aria-describedby={`capability-summary-${service.id}`}
                  aria-haspopup="dialog"
                  suppressHydrationWarning
                >
                  <span className="capability-spotlight" aria-hidden="true" />
                  <CapabilityArtwork slug={service.slug} icon={service.icon} />
                  <span className="capability-copy">
                    {service.eyebrow && <small>{service.eyebrow}</small>}
                    <strong>{service.title}</strong>
                    <span id={`capability-summary-${service.id}`}>{service.summary}</span>
                    {visibleTags.length > 0 && (
                      <span className="capability-chips" aria-hidden="true">
                        {visibleTags.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="capability-action">
                    <span>Start a project</span>
                    <span className="capability-action-orb" aria-hidden="true"><ArrowUpRight size={16} /></span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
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
