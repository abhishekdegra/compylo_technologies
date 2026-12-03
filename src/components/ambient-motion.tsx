"use client";

import { useEffect } from "react";

export function AmbientMotion() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-ambient-motion]");
    if (!("IntersectionObserver" in window)) {
      for (const section of sections) section.setAttribute("data-in-view", "");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute("data-in-view", isIntersecting);
        }
      },
      { rootMargin: "80px 0px" },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return null;
}
