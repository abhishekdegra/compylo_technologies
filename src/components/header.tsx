"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CalendarDays, Mail, Menu, X } from "lucide-react";
import type { MouseEvent } from "react";
import { Logo } from "@/components/logo";

const noopSubscribe = () => () => {};

function NavigationHint() {
  const { pending } = useLinkStatus();
  return <span className="nav-hint" data-pending={pending} aria-hidden="true" />;
}

export function Header({ links, bookLabel, email }: { links: { href: string; label: string }[]; bookLabel?: string; email: string }) {
  const pathname = usePathname();
  // A streamed header can hydrate after the browser has already changed routes.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const activePath = hydrated ? pathname : undefined;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    menu.current?.close();
  }

  function openMenu() {
    menu.current?.showModal();
    setOpen(true);
  }

  function dismissFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeMenu();
  }

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeForDesktop = () => { if (desktop.matches) closeMenu(); };
    desktop.addEventListener("change", closeForDesktop);
    return () => {
      desktop.removeEventListener("change", closeForDesktop);
    };
  }, [open]);

  useEffect(() => {
    const dialog = menu.current;
    if (dialog?.open) dialog.close();
  }, [pathname]);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="shell header-inner" data-menu={links.length > 0}>
        <Logo />
        {links.length > 0 && <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map((item) => (
            <Link key={item.href} href={item.href} aria-current={activePath === item.href ? "page" : undefined}>
              {item.label}<NavigationHint />
            </Link>
          ))}
        </nav>}
        <div className="header-actions">
          {bookLabel && <Link href="/book" className="header-cta" aria-current={activePath === "/book" ? "page" : undefined}>
            <CalendarDays size={17} aria-hidden="true" /> <span>{bookLabel}</span>
            <NavigationHint />
          </Link>}
          <button ref={menuToggle} type="button" className="menu-toggle" onClick={openMenu}
            aria-expanded={open} aria-controls="mobile-menu" aria-haspopup="dialog" aria-label="Open menu" suppressHydrationWarning>
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <dialog ref={menu} id="mobile-menu" className="mobile-menu" aria-label="Site menu" onClick={dismissFromBackdrop}
        onClose={() => { setOpen(false); menuToggle.current?.focus(); }}>
        <div className="mobile-menu-panel">
          <div className="mobile-menu-top">
            <Logo onNavigate={closeMenu} />
            <button type="button" className="mobile-menu-close" onClick={closeMenu} aria-label="Close menu" suppressHydrationWarning><X size={21} aria-hidden="true" /></button>
          </div>
          {links.length > 0 && <nav aria-label="Mobile navigation">
            {links.map((item) => (
              <Link key={item.href} href={item.href} aria-current={activePath === item.href ? "page" : undefined} onNavigate={closeMenu}>{item.label}</Link>
            ))}
          </nav>}
          <div className="mobile-menu-meta">
            {bookLabel && <Link href="/book" className="header-cta" onNavigate={closeMenu} aria-current={activePath === "/book" ? "page" : undefined}>
              <CalendarDays size={18} aria-hidden="true" /> <span>{bookLabel}</span>
            </Link>}
            <a className="mobile-menu-contact" href={`mailto:${email}`}><Mail size={17} aria-hidden="true" /> Email us</a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
