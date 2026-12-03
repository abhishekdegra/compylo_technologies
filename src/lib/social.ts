export const socialPlatforms = ["linkedin", "instagram", "facebook", "twitter", "youtube", "github"] as const;

export type SocialPlatform = (typeof socialPlatforms)[number];

export type SocialEntry = {
  enabled: boolean;
  url: string;
};

export type SocialSettings = Record<SocialPlatform, SocialEntry>;

export const socialMeta: Record<SocialPlatform, { label: string; shortLabel: string; placeholder: string }> = {
  linkedin: {
    label: "LinkedIn",
    shortLabel: "LinkedIn",
    placeholder: "https://www.linkedin.com/company/your-company/",
  },
  instagram: {
    label: "Instagram",
    shortLabel: "Instagram",
    placeholder: "https://www.instagram.com/yourhandle/",
  },
  facebook: {
    label: "Facebook",
    shortLabel: "Facebook",
    placeholder: "https://www.facebook.com/yourpage/",
  },
  twitter: {
    label: "X (Twitter)",
    shortLabel: "X / Twitter",
    placeholder: "https://x.com/yourhandle",
  },
  youtube: {
    label: "YouTube",
    shortLabel: "YouTube",
    placeholder: "https://www.youtube.com/@yourchannel",
  },
  github: {
    label: "GitHub",
    shortLabel: "GitHub",
    placeholder: "https://github.com/your-org",
  },
};

export function createDefaultSocial(defaultLinkedin: string): SocialSettings {
  return {
    linkedin: { enabled: Boolean(defaultLinkedin), url: defaultLinkedin },
    instagram: { enabled: false, url: "" },
    facebook: { enabled: false, url: "" },
    twitter: { enabled: false, url: "" },
    youtube: { enabled: false, url: "" },
    github: { enabled: false, url: "" },
  };
}

function safeHref(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    return ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

export function normalizeSocialSettings(rawSocial: unknown, legacyLinkedin: unknown, defaultLinkedin: string): SocialSettings {
  const defaults = createDefaultSocial(defaultLinkedin);
  const hasSavedSocial = Boolean(rawSocial && typeof rawSocial === "object" && !Array.isArray(rawSocial));
  const record = hasSavedSocial ? (rawSocial as Record<string, unknown>) : {};
  const legacyUrl = safeHref(legacyLinkedin);

  const normalized = {} as SocialSettings;
  for (const platform of socialPlatforms) {
    const item = record[platform];
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const entry = item as { enabled?: unknown; url?: unknown };
      const url = safeHref(entry.url);
      normalized[platform] = {
        enabled: Boolean(entry.enabled) && Boolean(url),
        url,
      };
    } else if (platform === "linkedin" && !hasSavedSocial) {
      const url = legacyUrl || defaults.linkedin.url;
      normalized.linkedin = { enabled: Boolean(url), url };
    } else {
      normalized[platform] = { ...defaults[platform] };
    }
  }
  return normalized;
}

export function getVisibleSocialLinks(settings: {
  showSocialLinks?: boolean;
  social?: Partial<SocialSettings>;
  linkedin?: string;
}): { platform: SocialPlatform; label: string; shortLabel: string; url: string }[] {
  if (settings.showSocialLinks === false) return [];
  const entries: { platform: SocialPlatform; label: string; shortLabel: string; url: string }[] = [];
  for (const platform of socialPlatforms) {
    const entry = settings.social?.[platform];
    const url = entry?.enabled ? safeHref(entry.url) : "";
    if (!url) continue;
    entries.push({
      platform,
      label: socialMeta[platform].label,
      shortLabel: socialMeta[platform].shortLabel,
      url,
    });
  }
  if (!settings.social && settings.linkedin) {
    const fallbackUrl = safeHref(settings.linkedin);
    if (fallbackUrl) {
      entries.push({
        platform: "linkedin",
        label: socialMeta.linkedin.label,
        shortLabel: socialMeta.linkedin.shortLabel,
        url: fallbackUrl,
      });
    }
  }
  return entries;
}
