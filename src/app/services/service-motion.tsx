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

    let frame = 0;
    let pending: { card: HTMLElement; x: number; y: number } | null = null;

    function spotlight(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>("[data-service-card]");
      if (!card) return;
      pending = { card, x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const sample = pending;
        if (!sample || !sample.card.isConnected) return;
        const bounds = sample.card.getBoundingClientRect();
        sample.card.style.setProperty("--spot-x", `${(sample.x - bounds.left).toFixed(1)}px`);
        sample.card.style.setProperty("--spot-y", `${(sample.y - bounds.top).toFixed(1)}px`);
      });
    }

    grid.addEventListener("pointermove", spotlight, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      grid.removeEventListener("pointermove", spotlight);
    };
  }, []);

  return null;
}
