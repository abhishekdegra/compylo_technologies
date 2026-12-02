"use client";

import { useEffect } from "react";

export function FragmentScroll({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;

    // The router can try the fragment while this streamed section is still loading.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;

      const offset = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - offset) > 2) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [id]);

  return null;
}
