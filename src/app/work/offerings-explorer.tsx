"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, Check, MessageSquare } from "lucide-react";
import { FragmentScroll } from "@/components/fragment-scroll";
import { workOfferingKeys } from "@/lib/work-offerings";
import type { WebsiteSection } from "@/lib/website-sections";
import { offeringIcons, offeringTabId, type OfferingKey } from "./offering-navigation";
import styles from "./offerings.module.css";

type Category = WebsiteSection & { key: OfferingKey };

function CategoryPreview({ category }: { category: OfferingKey }) {
  return (
    <div className={styles.preview} aria-hidden="true">
      {category === "workWebsites" && <div className={`${styles.mock} ${styles.browser}`}>
        <div className={styles.chrome}><i /><i /><i /></div>
        <div className={styles.wireframe}><i /><i /></div>
        <div className={styles.siteBody}><i /><i /><i /></div>
      </div>}
      {category === "workApps" && <div className={`${styles.mock} ${styles.phone}`}>
        <div className={styles.phoneTop} />
        <div className={styles.phoneTitle}><CalendarCheck size={23} /><i /></div>
        <div className={styles.slots}><i /><i /><i /><i /><i /><i /></div>
        <div className={styles.confirm}><Check size={15} /></div>
      </div>}
      {category === "workSoftware" && <div className={`${styles.mock} ${styles.dashboard}`}>
        <div className={styles.chrome}><i /><i /><i /></div>
        <div className={styles.kanban}>{[0, 1, 2].map((column) => <div key={column}><i /><span /><span /><span /></div>)}</div>
      </div>}
      {category === "workAI" && <div className={`${styles.mock} ${styles.assistant}`}>
        <div className={styles.chatTitle}><MessageSquare size={18} /><i /></div>
        <div className={styles.chatBubbles}><i /><i /></div>
        <div className={styles.wave}>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((bar) => <i key={bar} />)}</div>
      </div>}
      {category === "workGrowth" && <div className={`${styles.mock} ${styles.dashboard}`}>
        <div className={styles.chrome}><i /><i /><i /></div>
        <div className={styles.chart}>{[0, 1, 2, 3, 4, 5, 6].map((bar) => <i key={bar} />)}</div>
      </div>}
    </div>
  );
}

export function OfferingsExplorer({ title, text, categories }: { title: string; text: string; categories: Category[] }) {
  const [selection, setSelection] = useState<OfferingKey>();
  const [seen, setSeen] = useState(false);
  const tabList = useRef<HTMLDivElement>(null);
  const active = categories.find(({ key }) => key === selection) ?? categories[0];
  const hasCategories = categories.length > 0;

  useEffect(() => {
    const selectFromHash = () => {
      const key = workOfferingKeys.find((key) => window.location.hash === `#${offeringTabId(key)}`);
      setSelection(key);
    };
    const initial = requestAnimationFrame(selectFromHash);
    window.addEventListener("hashchange", selectFromHash);
    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("hashchange", selectFromHash);
    };
  }, []);

  useEffect(() => {
    const tabs = tabList.current;
    if (!tabs || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(tabs);
    return () => observer.disconnect();
  }, [hasCategories]);

  if (!active) return null;

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = categories.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = index === 0 ? last : index - 1; break;
      case "ArrowRight": next = index === last ? 0 : index + 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    const category = categories[next];
    setSelection(category.key);
    document.getElementById(offeringTabId(category.key))?.focus();
  }

  return (
    <section id="work-offerings" className={styles.section} aria-labelledby="work-offerings-title">
      <FragmentScroll id="work-offerings" />
      <FragmentScroll id={offeringTabId(active.key)} />
      <div className="shell">
        <header className={styles.heading}>
          <div><p className="eyebrow">Compylo capabilities</p><h2 id="work-offerings-title">{title}</h2></div>
          <p>{text}</p>
        </header>
        <div className={styles.explorer} data-seen={seen}>
          <div className={styles.tabRail}>
          <div className={styles.filters} ref={tabList} role="tablist" aria-label="Offering categories"
            style={{ "--tab-count": categories.length, "--tab-index": categories.indexOf(active) } as CSSProperties}>
            {categories.map(({ key, title }, index) => {
              const Icon = offeringIcons[key];
              return (
                <button type="button" role="tab" key={key} id={offeringTabId(key)} aria-selected={key === active.key} aria-controls={`offerings-${key}`}
                  tabIndex={key === active.key ? 0 : -1} onClick={() => setSelection(key)} onKeyDown={(event) => handleTabKey(event, index)}>
                  <Icon size={19} aria-hidden="true" /><span>{title}</span>
                </button>
              );
            })}
          </div>
          </div>
          {categories.map(({ key, title, text, items }) => {
            return (
              <div key={key} id={`offerings-${key}`} role="tabpanel" aria-labelledby={offeringTabId(key)} hidden={key !== active.key} className={styles.panel} data-category={key}>
                <div className={styles.banner}>
                  <div className={styles.bannerCopy}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <Link href="/contact#project-brief" className={styles.enquiry}>Discuss your project <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </div>
                  <CategoryPreview category={key} />
                </div>
                <ul className={styles.cards} role="list">
                  {items.map((item, index) => (
                    <li key={index} className={styles.card}>
                      <span className={styles.itemIcon}><Check size={15} aria-hidden="true" /></span>
                      <div><h4>{item.title}</h4><p>{item.text}</p></div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
