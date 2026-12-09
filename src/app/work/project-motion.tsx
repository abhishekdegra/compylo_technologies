"use client";

import { useEffect } from "react";

export function ProjectMotion() {
  useEffect(() => {
    const grid = document.querySelector<HTMLElement>("[data-work-projects]");
    if (!grid) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-revealed", "");
        observer?.unobserve(target);
      }
    }, { threshold: 0.12 }) : null;
    grid.querySelectorAll("[data-work-project]").forEach((card) => observer?.observe(card));

    function spotlight(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !motion.matches || !(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>("[data-work-project]");
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
    }

    grid.addEventListener("pointermove", spotlight, { passive: true });
    return () => {
      observer?.disconnect();
      grid.removeEventListener("pointermove", spotlight);
    };
  }, []);

  return null;
}
