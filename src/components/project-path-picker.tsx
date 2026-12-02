"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Layers3, RefreshCcw, Workflow } from "lucide-react";
import type { VisibleProjectPath } from "@/lib/project-paths";
import styles from "@/app/services/services.module.css";

const pathIcons = { launch: Workflow, extend: Layers3, improve: RefreshCcw };

export function ProjectPathPicker({ paths }: { paths: VisibleProjectPath[] }) {
  const [selected, setSelected] = useState(0);
  const group = useId();
  const path = paths[selected] ?? paths[0];
  if (!path) return null;

  return (
    <div className={styles.pathPicker}>
      <fieldset className={styles.pathChoices}>
        <legend className="sr-only">Choose your project goal</legend>
        {paths.map(({ id, title }, index) => {
          const Icon = pathIcons[id];
          return (
            <label key={id}>
              <input type="radio" className="sr-only" name={group} checked={index === selected} onChange={() => setSelected(index)} />
              <span><Icon size={21} aria-hidden="true" />{title}</span>
            </label>
          );
        })}
      </fieldset>
      <div className={styles.pathResult} data-path={path.id}>
        <div className={styles.pathContent} key={path.id}>
          <h3>{path.title}</h3>
          <p>{path.description}</p>
          <ol className={styles.pathSteps}>{path.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span>{step}</li>)}</ol>
          <Link href={`/contact?goal=${path.id}#project-brief`} className="button button-secondary">Start with this goal</Link>
        </div>
      </div>
    </div>
  );
}
