"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Code2, Crosshair, PackageCheck, RotateCcw } from "lucide-react";
import type { SectionItem } from "@/lib/website-sections";
import { DeliverySample } from "@/components/delivery-sample";
import styles from "./work-handoffs.module.css";

const handoffs = [
  { id: "understand", icon: Crosshair, outcome: "Clear product direction" },
  { id: "build", icon: Code2, outcome: "Working software" },
  { id: "handover", icon: PackageCheck, outcome: "System and documentation" },
] as const;

const defaultTitle = "One team, from the first decision to handover.";

export function WorkHandoffs({ title, text, items }: { title: string; text: string; items: SectionItem[] }) {
  const [play, setPlay] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const stages = handoffs.flatMap((stage, index) => {
    const copy = items[index];
    return copy?.enabled ? [{ ...stage, title: copy.title, text: copy.text }] : [];
  });
  const canReplay = stages.length > 1;

  useEffect(() => {
    const target = board.current?.querySelector("li");
    if (!canReplay || !target || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlay((current) => current || 1);
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [canReplay]);

  return (
    <section id="how-we-build" className={`section ${styles.section}`} aria-labelledby="how-we-build-title">
      <div className="shell">
        <div className={styles.intro} data-has-stages={stages.length > 0 ? "" : undefined}>
          <div>
            <p className="studio-kicker">How we work</p>
            <h2 id="how-we-build-title">{title === defaultTitle
              ? <>One team, from the first decision <span>to handover.</span></>
              : title}</h2>
          </div>
          <p className={styles.description}>{text}</p>
        </div>
        {stages.length > 0 && <div className={styles.board} ref={board}>
          <ol key={play} className={styles.stages} data-count={stages.length} data-playing={play > 0 ? "" : undefined} role="list">
            {stages.map(({ id, title, text, icon: Icon, outcome }, index) => (
              <li className={styles.stage} data-stage={id} key={id}>
                <div className={styles.diagram} aria-hidden="true">
                  <div className={styles.art}>
                    <span /><span /><span />
                    <Icon className={styles.artIcon} size={29} strokeWidth={1.55} />
                  </div>
                </div>
                <div className={styles.stageCopy}>
                  <h3><span aria-hidden="true">0{index + 1}</span>{title}</h3>
                  <p>{text}</p>
                  <div className={styles.outcome}><Check size={14} strokeWidth={2.3} aria-hidden="true" />{outcome}</div>
                </div>
                {index < stages.length - 1 && <div className={styles.connector} aria-hidden="true">
                  <span className={styles.connectorFill} />
                  <span className={styles.packet} />
                  <ArrowRight className={styles.arrow} size={16} strokeWidth={1.8} />
                </div>}
              </li>
            ))}
          </ol>
          {canReplay && <button type="button" className={styles.replay} onClick={() => setPlay((current) => current + 1)}>
            <RotateCcw size={16} aria-hidden="true" /> Replay handoffs
          </button>}
        </div>}
        {(items[1]?.enabled || items[2]?.enabled) && <div className={styles.samples}>
          {items[1]?.enabled && <DeliverySample kind="update" />}
          {items[2]?.enabled && <DeliverySample kind="handover" id="sample-handover" />}
        </div>}
      </div>
    </section>
  );
}
