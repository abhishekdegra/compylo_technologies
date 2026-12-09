import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className={styles.notFound} aria-labelledby="not-found-title">
      <div className="shell">
        <div className={styles.card}>
          <div className={styles.copy}>
            <p className={`eyebrow ${styles.eyebrow}`}>404 · Page not found</p>
            <h1 id="not-found-title">
              This route went <span>off-script.</span>
            </h1>
            <p>
              The page may have moved or the URL may be mistyped. Head back home or jump directly to our work and services.
            </p>
            <div className={styles.actions}>
              <Link href="/" className={`button ${styles.primary}`}>
                <ArrowLeft size={17} aria-hidden="true" /> Return home
              </Link>
              <Link href="/services" className={`button ${styles.secondary}`}>
                Services <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/work" className={`button ${styles.secondary}`}>
                Selected work <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/contact" className={`button ${styles.secondary}`}>
                Contact <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className={styles.orbitBox} aria-hidden="true">
            <div className={styles.ring}>
              <Compass size={26} />
              <strong>404</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
