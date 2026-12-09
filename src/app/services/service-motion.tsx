"use client";

import { useEffect } from "react";

export function ServiceMotion() {
  useEffect(() => {
    const grid = document.querySelector<HTMLElement>("[data-service-grid]");
    if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = grid.querySelectorAll<HTMLElement>("[data-service-card]");
    const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-revealed", "");
        observer?.unobserve(target);
      }
    }, { threshold: 0.15 }) : null;
    cards.forEach((card) => observer?.observe(card));

    function spotlight(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
      const card = (event.target as Element).closest<HTMLElement>("[data-service-card]");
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
