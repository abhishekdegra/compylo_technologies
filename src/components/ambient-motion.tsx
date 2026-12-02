"use client";

import { useEffect } from "react";

export function AmbientMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = document.querySelectorAll<HTMLElement>("[data-ambient-motion]");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute("data-in-view", isIntersecting);
      }
    });
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return null;
}
