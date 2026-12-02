"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

export function EngineeringMotion() {
  const [paused, setPaused] = useState(false);

  // Browser form helpers may add attributes before this control hydrates.
  return (
    <button
      type="button"
      className="engineering-motion"
      aria-label="Pause section animations"
      aria-pressed={paused}
      title={paused ? "Resume animations" : "Pause animations"}
      onClick={() => setPaused((value) => !value)}
      suppressHydrationWarning
    >
      {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
    </button>
  );
}
