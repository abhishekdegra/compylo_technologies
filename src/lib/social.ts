export const socialPlatforms = [
  "linkedin",
  "instagram",
  "facebook",
  "x",
  "youtube",
  "whatsapp",
  "github",
  "other",
] as const;

export type SocialPlatform = (typeof socialPlatforms)[number];

export type PublicSocialLink = {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  sortOrder: number;
  isActive: boolean;
};

export const MAX_SOCIAL_LINKS = 12;
export const MAX_SOCIAL_URL_LENGTH = 300;
export const MAX_SOCIAL_LABEL_LENGTH = 60;

export const socialMeta: Record<
  SocialPlatform,
  { label: string; hostHint: string; placeholder: string }
> = {
  linkedin: {
    label: "LinkedIn",
    hostHint: "linkedin.com or www.linkedin.com",
    placeholder: "https://www.linkedin.com/company/compylo-technologies/",
  },
  instagram: {
    label: "Instagram",
    hostHint: "instagram.com or www.instagram.com",
    placeholder: "https://www.instagram.com/compylo.technologies/",
  },
  facebook: {
    label: "Facebook",
    hostHint: "facebook.com, www.facebook.com, or fb.com",
    placeholder: "https://www.facebook.com/profile.php?id=61591557579131",
  },
  x: {
    label: "X (Twitter)",
    hostHint: "x.com or twitter.com",
    placeholder: "https://x.com/yourhandle",
  },
  youtube: {
    label: "YouTube",
    hostHint: "youtube.com or youtu.be",
    placeholder: "https://www.youtube.com/@yourchannel",
  },
  whatsapp: {
    label: "WhatsApp",
    hostHint: "wa.me or api.whatsapp.com",
    placeholder: "https://wa.me/919521399708",
  },
  github: {
    label: "GitHub",
    hostHint: "github.com",
    placeholder: "https://github.com/your-org",
  },
  other: {
    label: "Other link",
    hostHint: "External HTTPS website (non-social host — verify trust)",
    placeholder: "https://example.com",
  },
};

export const defaultSocialSeeds: readonly {
  platform: SocialPlatform;
  label: string;
  url: string;
  sortOrder: number;
  isActive: boolean;
}[] = [
  {
    platform: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/company/compylo-technologies/",
    sortOrder: 0,
    isActive: true,
  },
  {
    platform: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/compylo.technologies/",
    sortOrder: 1,
    isActive: true,
  },
  {
    platform: "facebook",
    label: "Facebook",
    url: "https://www.facebook.com/profile.php?id=61591557579131",
    sortOrder: 2,
    isActive: true,
  },
];

const allowedHostsByPlatform: Record<Exclude<SocialPlatform, "other">, ReadonlySet<string>> = {
  linkedin: new Set(["linkedin.com", "www.linkedin.com"]),
  instagram: new Set(["instagram.com", "www.instagram.com"]),
  facebook: new Set(["facebook.com", "www.facebook.com", "fb.com"]),
  x: new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]),
  youtube: new Set(["youtube.com", "www.youtube.com", "youtu.be"]),
  whatsapp: new Set(["wa.me", "api.whatsapp.com"]),
  github: new Set(["github.com", "www.github.com"]),
};

const trackedParams = new Set([
  "fbclid",
  "gclid",
  "dclid",
  "msclkid",
  "igsh",
  "igshid",
  "si",
  "feature",
  "ref",
  "ref_src",
  "ref_url",
  "source",
  "s",
  "t",
  "mc_cid",
  "mc_eid",
  "_hsenc",
  "_hsmi",
  "mkt_tok",
  "yclid",
  "trk",
  "trkinfo",
]);

function isTrackingParam(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.startsWith("utm_") || trackedParams.has(lower);
}

function isDisallowedHost(host: string): boolean {
  if (!host || !host.includes(".")) return true;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  return false;
}

export function normalizeAndValidateSocialUrl(
  platform: SocialPlatform,
  rawValue: unknown,
): { ok: true; url: string } | { ok: false; error: string } {
  if (typeof rawValue !== "string") {
    return { ok: false, error: "URL must be text." };
  }
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { ok: false, error: "Profile URL is required." };
  }
  if (trimmed.length > 500) {
    return { ok: false, error: `URL must not exceed ${MAX_SOCIAL_URL_LENGTH} characters.` };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Enter a valid HTTPS URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTPS URLs are allowed." };
  }
  if (parsed.username || parsed.password || parsed.port) {
    return { ok: false, error: "URL cannot include credentials or custom ports." };
  }

  const host = parsed.hostname.toLowerCase();
  if (platform === "other") {
    if (isDisallowedHost(host)) {
      return { ok: false, error: "Enter a valid public HTTPS domain." };
    }
  } else if (!allowedHostsByPlatform[platform].has(host)) {
    return {
      ok: false,
      error: `URL hostname must match ${socialMeta[platform].hostHint}.`,
    };
  }

  parsed.hash = "";

  const isFacebookProfilePhp =
    platform === "facebook" &&
    (host === "facebook.com" || host === "www.facebook.com") &&
    parsed.pathname === "/profile.php";

  if (isFacebookProfilePhp) {
    const profileId = parsed.searchParams.get("id")?.trim() ?? "";
    if (!profileId || !/^[A-Za-z0-9._-]+$/.test(profileId)) {
      return { ok: false, error: "Facebook profile.php URLs must include a valid id parameter." };
    }
    parsed.search = "";
    parsed.searchParams.set("id", profileId);
  } else {
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (key.toLowerCase() === "id" || isTrackingParam(key)) {
        parsed.searchParams.delete(key);
      }
    }
  }

  const normalized = parsed.toString();
  if (normalized.length > MAX_SOCIAL_URL_LENGTH) {
    return { ok: false, error: `URL must not exceed ${MAX_SOCIAL_URL_LENGTH} characters.` };
  }

  return { ok: true, url: normalized };
}
