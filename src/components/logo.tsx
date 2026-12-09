import Link from "next/link";
import Image from "next/image";

export function Logo({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <Link href="/" className="brand" aria-label="Compylo Technologies home" onClick={onNavigate}>
      <span className="brand-mark" aria-hidden="true">
        <Image src="/brand/compylo-mark.svg" alt="" width={43} height={39} loading="eager" unoptimized />
      </span>
      {!compact && (
        <span className="brand-copy">
          <strong>compylo</strong>
          <small>technologies</small>
        </span>
      )}
    </Link>
  );
}
