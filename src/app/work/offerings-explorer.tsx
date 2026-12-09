"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck, Check, MessageSquare, MousePointer2 } from "lucide-react";
import { FragmentScroll } from "@/components/fragment-scroll";
import { workOfferingKeys } from "@/lib/work-offerings";
import type { WebsiteSection } from "@/lib/website-sections";
import { offeringIcons, offeringTabId, type OfferingKey } from "./offering-navigation";
import styles from "./offerings.module.css";

type Category = WebsiteSection & { key: OfferingKey };

function categoryFromHash() {
  return workOfferingKeys.find((key) => window.location.hash === `#${offeringTabId(key)}`);
}

function CategoryPreview({ category }: { category: OfferingKey }) {
  const Icon = offeringIcons[category];

  return (
    <div className={styles.preview} aria-hidden="true">
      <span className={styles.previewBadge}><Icon size={19} /></span>
      {category === "workWebsites" && <div className={`${styles.mock} ${styles.browser}`}>
        <div className={styles.chrome}><i /><i /><i /></div>
        <div className={styles.wireframe}><i /><i /></div>
        <div className={styles.siteBody}><i /><i /><i /></div>
        <MousePointer2 className={styles.previewCursor} size={23} />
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
  const [initialFragment, setInitialFragment] = useState<OfferingKey>();
  const [seen, setSeen] = useState(false);
  const explorer = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const active = categories.find(({ key }) => key === selection) ?? categories[0];
  const hasCategories = categories.length > 0;

  useEffect(() => {
    const selectFromHash = () => {
      setSelection(categoryFromHash());
    };
    const initial = requestAnimationFrame(() => {
      const key = categoryFromHash();
      setSelection(key);
      setInitialFragment(key);
    });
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

  useEffect(() => {
    const lists = explorer.current?.querySelectorAll(`.${styles.cards}`);
    if (!lists || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-visible", "true");
        observer.unobserve(target);
      }
    });
    lists.forEach((list) => observer.observe(list));
    return () => observer.disconnect();
  }, [categories]);

  if (!active) return null;

  function selectTab(key: OfferingKey) {
    if (categoryFromHash() && window.location.hash !== `#${offeringTabId(key)}`) {
      // Keep an existing category link current without jumping as the user moves between tabs.
      window.history.replaceState(null, "", `#${offeringTabId(key)}`);
    }
    setSelection(key);
  }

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
    selectTab(category.key);
    document.getElementById(offeringTabId(category.key))?.focus();
  }

  return (
    <section id="work-offerings" className={styles.section} aria-labelledby="work-offerings-title">
      <FragmentScroll id="work-offerings" />
      {initialFragment && <FragmentScroll id={offeringTabId(initialFragment)} />}
      <div className="shell">
        <header className={styles.heading}>
          <div><p className="eyebrow">Compylo capabilities</p><h2 id="work-offerings-title">{title}</h2></div>
          <p>{text}</p>
        </header>
        <div className={styles.explorer} ref={explorer} data-seen={seen}>
          <div className={styles.tabRail}>
            <div className={styles.filters} ref={tabList} role="tablist" aria-label="Offering categories"
              style={{ "--tab-count": categories.length, "--tab-index": categories.indexOf(active) } as CSSProperties}>
              {categories.map(({ key, title }, index) => {
                const Icon = offeringIcons[key];
                return (
                  <button type="button" role="tab" key={key} id={offeringTabId(key)} aria-selected={key === active.key} aria-controls={`offerings-${key}`}
                    className={styles.category} data-category={key}
                    tabIndex={key === active.key ? 0 : -1} onClick={() => selectTab(key)} onKeyDown={(event) => handleTabKey(event, index)} suppressHydrationWarning>
                    <span className={styles.filterIcon}><Icon size={18} aria-hidden="true" /></span><span>{title}</span>
                    <ArrowRight className={styles.filterArrow} size={15} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
          {categories.map(({ key, title, text, items }) => {
            return (
              <div key={key} id={`offerings-${key}`} role="tabpanel" aria-labelledby={offeringTabId(key)} hidden={key !== active.key} className={`${styles.panel} ${styles.category}`} data-category={key}>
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
                    <li key={index} className={styles.card} style={{ "--card-order": Math.min(index, 5) } as CSSProperties}>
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
