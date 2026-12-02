"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { TechnologyMark, technologyMarks } from "@/components/technology-mark";

const orbitMarks = technologyMarks.slice(0, 6);
const orbitSeconds = 46;

export function BrandOrbit() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`brand-orbit${paused ? " orbit-paused" : ""}`} data-ambient-motion>
      <div className="orbit-entrance">
        <div className="orbit-stage">
          <div className="orbit-atmosphere" aria-hidden="true" />
          <div className="orbit-path orbit-path-main" aria-hidden="true" />
          <div className="orbit-path orbit-path-offset" aria-hidden="true" />
          <div className="orbit-path orbit-path-inner" aria-hidden="true" />
          <div className="orbit-core" aria-hidden="true">
            <div className="orbit-core-light" />
            <Image src="/brand/compylo-mark.svg" alt="" width={320} height={290} unoptimized preload />
          </div>
          <ul className="orbit-marks" aria-label="Featured technologies">
            {orbitMarks.map(({ id, name }, index) => {
              const phase = (index + 0.45) / orbitMarks.length;
              const style = {
                "--phase": `${phase * 100}%`,
                "--flight-delay": `${-phase * orbitSeconds}s`,
                "--flight-duration": `${orbitSeconds}s`,
                "--fallback-x": `${50 + Math.cos(phase * 2 * Math.PI) * 37}%`,
                "--fallback-y": `${50 + Math.sin(phase * 2 * Math.PI) * 35}%`,
              } as CSSProperties;
              return (
                <li key={id} style={style}>
                  <span className="orbit-tile"><TechnologyMark id={id} size={34} /><span>{name}</span></span>
                </li>
              );
            })}
          </ul>
          <div className="orbit-glint" aria-hidden="true" />
        </div>
      </div>
      <div className="orbit-caption">
        <span>DESIGN <i /> ENGINEERING <i /> INFRASTRUCTURE</span>
        {/* Browser form helpers can add attributes before this control hydrates. */}
        <button type="button" suppressHydrationWarning onClick={() => setPaused((value) => !value)}
          aria-pressed={paused} aria-label={paused ? "Play technology animation" : "Pause technology animation"}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </div>
  );
}
