"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Code2, Compass, Layers3, Radio } from "lucide-react";
import { DeliveryScene } from "@/components/delivery-scene";
import { DeliverySample } from "@/components/delivery-sample";
import type { SectionItem } from "@/lib/website-sections";

const stageDetails = [
  {
    id: "discover",
    sample: "brief",
    icon: Compass,
    heading: "Find the right problem.",
    deliverables: ["A focused product brief", "Priorities and success criteria"],
  },
  {
    id: "design",
    sample: "prototype",
    icon: Layers3,
    heading: "Make the experience tangible.",
    deliverables: ["Interactive prototypes", "A design system ready for engineering"],
  },
  {
    id: "engineer",
    sample: "update",
    icon: Code2,
    heading: "Ship in visible increments.",
    deliverables: ["Working demos", "A tested, maintainable codebase"],
  },
  {
    id: "evolve",
    sample: "handover",
    icon: Radio,
    heading: "Learn from the launch.",
    deliverables: ["A production handover", "A roadmap for the next release"],
  },
] as const;

export function DeliverySteps({ items, note }: { items: SectionItem[]; note: ReactNode }) {
  const base = useId();
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = stageDetails.flatMap((stage, index) => items[index]?.enabled ? [{ ...stage, ...items[index] }] : []);
  if (!steps.length) return null;

  const active = Math.min(selected, steps.length - 1);
  const previous = (active + steps.length - 1) % steps.length;
  const next = (active + 1) % steps.length;

  function selectStage(index: number, focusTab = false) {
    setSelected(index);
    if (focusTab) tabs.current[index]?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % steps.length,
      ArrowLeft: (index + steps.length - 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectStage(next, true);
  }

  return (
    <div className="delivery-steps" data-stage={steps[active].id}>
      <div className="delivery-tabs" role="tablist" aria-label="Product delivery stages" data-count={steps.length}>
        {steps.map(({ id, title, icon: Icon }, index) => (
          <button key={id} type="button" role="tab" id={`${base}-tab-${index}`}
            ref={(element) => { tabs.current[index] = element; }}
            aria-controls={`${base}-panel-${index}`} aria-selected={index === active}
            tabIndex={index === active ? 0 : -1} onClick={() => selectStage(index)}
            onKeyDown={(event) => navigate(event, index)} suppressHydrationWarning>
            <span className="delivery-tab-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
            <span className="delivery-tab-label">{title}</span>
            <span className="delivery-tab-number" aria-hidden="true">0{index + 1}</span>
          </button>
        ))}
      </div>
      {steps.map(({ id, heading, text, deliverables, sample }, index) => (
        <div key={id} className="delivery-panel" role="tabpanel" id={`${base}-panel-${index}`}
          aria-labelledby={`${base}-tab-${index}`} tabIndex={0} hidden={index !== active}>
          <div className="delivery-copy">
            <h3>{heading}</h3>
            <p className="delivery-summary">{text}</p>
            <div className="delivery-outcomes">
              <p>What you get</p>
              <ul role="list">{deliverables.map((item) => (
                <li key={item}><span><Check size={13} strokeWidth={2.5} aria-hidden="true" /></span>{item}</li>
              ))}</ul>
            </div>
            <DeliverySample kind={sample} dark />
          </div>
          <DeliveryScene stage={id} />
        </div>
      ))}
      <div className="delivery-footer">
        <p className="delivery-note">{note}</p>
        {steps.length > 1 && <div className="delivery-controls">
          <p className="sr-only" aria-live="polite">{steps[active].title}, stage {active + 1} of {steps.length}</p>
          <button type="button" aria-label="Previous stage" onClick={() => selectStage(previous)} suppressHydrationWarning><ArrowLeft size={17} aria-hidden="true" /></button>
          <button type="button" aria-label={`Next stage: ${steps[next].title}`} onClick={() => selectStage(next)} suppressHydrationWarning>
            <span>{steps[next].title}</span><ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>}
      </div>
    </div>
  );
}
