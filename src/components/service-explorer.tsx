"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Check, CircleDot, Play } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";
import { getServicePresentation } from "@/lib/service-presentation";
import type { PublicService } from "@/lib/fallback-data";
import styles from "@/app/services/services.module.css";
import { ServiceVisual } from "@/app/services/service-visual";

type ExplorerService = Pick<PublicService, "id" | "slug" | "title" | "summary" | "icon">;
const stageIcons = [CircleDot, Play, Check];

export function ServiceExplorer({ services }: { services: ExplorerService[] }) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % services.length; break;
      case "ArrowLeft": next = (index - 1 + services.length) % services.length; break;
      case "Home": next = 0; break;
      case "End": next = services.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  const service = services[selected] ?? services[0];
  if (!service) return null;
  const { stages } = getServicePresentation(service.slug, service.title);

  return (
    <div id="service-explorer" className={styles.explorer}>
      <div className={styles.explorerTabs} role="tablist" aria-label="Explore what we build">
        {services.map(({ id: key, slug, title, icon }, index) => {
          const { label } = getServicePresentation(slug, title);
          return <button
            key={key}
            ref={(element) => { tabs.current[index] = element; }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-label={label === title ? title : `${label} · ${title}`}
            aria-selected={service.id === key}
            aria-controls={`${id}-preview`}
            tabIndex={service.id === key ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => handleKeys(event, index)}
            suppressHydrationWarning
          >
            <ServiceIcon name={icon} size={18} />
            <span>{label}</span>
          </button>;
        })}
      </div>
      <div className={styles.explorerPanel} id={`${id}-preview`} role="tabpanel" aria-labelledby={`${id}-tab-${services.indexOf(service)}`}>
        <div className={styles.explorerContent} key={service.id}>
          <div className={styles.explorerShowcase}>
            <div className={styles.explorerCopy}><h2>{service.title}</h2><p>{service.summary}</p></div>
            <div className={styles.explorerArt} aria-hidden="true"><ServiceVisual slug={service.slug} /></div>
          </div>
          <ol className={styles.serviceFlow} aria-label="Example workflow">
            {stages.map((stage, index) => {
              const Icon = stageIcons[index];
              return <li key={stage}><span><Icon size={18} aria-hidden="true" /></span>{stage}</li>;
            })}
          </ol>
          <div className={styles.explorerActions}>
            <Link href={`/contact?service=${encodeURIComponent(service.slug)}#project-brief`}>Discuss this service</Link>
            <a href={`#${service.slug}`}>What’s included</a>
          </div>
        </div>
      </div>
    </div>
  );
}
