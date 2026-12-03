import { SocialIcon } from "@/components/social-icon";
import type { PublicSocialLink } from "@/lib/social";

export function SocialLinks({
  links,
  className = "social-links",
  itemClassName = "social-link",
  iconSize = 18,
}: {
  links: readonly Pick<PublicSocialLink, "id" | "platform" | "label" | "url">[];
  className?: string;
  itemClassName?: string;
  iconSize?: number;
}) {
  if (!links.length) return null;

  return (
    <div className={className} aria-label="Social media">
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer me"
          className={itemClassName}
          aria-label={`Compylo Technologies on ${link.label}`}
          title={link.label}
        >
          <SocialIcon platform={link.platform} size={iconSize} />
        </a>
      ))}
    </div>
  );
}
