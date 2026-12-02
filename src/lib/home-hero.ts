export const homeHero = {
  slug: "home",
  eyebrow: "Design & engineering for growing businesses",
  headline: "Websites, apps",
  accent: "and AI automation.",
  description: "Launch a new product or make what’s live work better. One team handles design, engineering and the handover.",
} as const;

const previousDefaults = {
  eyebrow: "Software, thoughtfully engineered",
  headline: "Digital systems built for",
  accent: "real growth.",
  description: "We design and engineer high-performance web platforms, mobile products, AI workflows and cloud systems for businesses ready to move with clarity.",
};

export function refreshDefaultHomeHero(page: {
  eyebrow: string;
  headline: string;
  accent: string | null;
  description: string;
}) {
  const previousHeadline = page.headline === previousDefaults.headline && page.accent === previousDefaults.accent;
  return {
    eyebrow: page.eyebrow === previousDefaults.eyebrow ? homeHero.eyebrow : page.eyebrow,
    headline: previousHeadline ? homeHero.headline : page.headline,
    accent: previousHeadline ? homeHero.accent : page.accent,
    description: page.description === previousDefaults.description ? homeHero.description : page.description,
  };
}
