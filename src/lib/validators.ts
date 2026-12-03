import { z } from "zod";
import { appointmentWindows } from "./booking";
import {
  MAX_SOCIAL_LABEL_LENGTH,
  normalizeAndValidateSocialUrl,
  socialPlatforms,
  type SocialPlatform,
} from "./social";

const phone = z.string().trim().max(20).regex(/^\+?[\d() -]+$/)
  .refine((value) => /^\d{7,15}$/.test(value.replace(/\D/g, "")));

export function safePublicUrl(value: unknown) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.toString() : null;
  } catch {
    return null;
  }
}

const safeWorkImagePath = /^\/work\/[a-z0-9][a-z0-9/_-]*\.(?:webp|png|jpg)$/i;

export function safeImageUrl(value: unknown) {
  if (typeof value !== "string" || !value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return null;
  if (trimmed.startsWith("/work/")) {
    if (trimmed.includes("..") || trimmed.includes("//")) return null;
    return safeWorkImagePath.test(trimmed) ? trimmed : null;
  }
  const result = safePublicUrl(trimmed);
  if (!result) return null;
  const url = new URL(result);
  if (url.protocol !== "https:" || url.port || url.hash) return null;
  return url.hostname === "images.unsplash.com" || url.hostname.endsWith(".linkedin.com") ? result : null;
}

const optionalSafeUrl = z.string().trim().max(500).refine((value) => !value || Boolean(safePublicUrl(value)));

export const companySettingsSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(160),
  phone,
  location: z.string().trim().min(1).max(160),
  linkedin: optionalSafeUrl.optional().default(""),
});

const socialPayloadSchema = z.strictObject({
  platform: z.enum(socialPlatforms),
  label: z.string().trim().min(1, "Label is required.").max(MAX_SOCIAL_LABEL_LENGTH, `Label must be at most ${MAX_SOCIAL_LABEL_LENGTH} characters.`),
  url: z.string().trim().min(1, "Profile URL is required."),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

export function validateSocialLinkInput(raw: unknown):
  | {
      ok: true;
      data: {
        platform: SocialPlatform;
        label: string;
        url: string;
        isActive: boolean;
        sortOrder?: number;
      };
    }
  | { ok: false; message: string } {
  const parsed = socialPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Check the platform, label, and URL.",
    };
  }
  const normalizedUrl = normalizeAndValidateSocialUrl(parsed.data.platform, parsed.data.url);
  if (!normalizedUrl.ok) {
    return { ok: false, message: normalizedUrl.error };
  }
  return {
    ok: true,
    data: {
      platform: parsed.data.platform,
      label: parsed.data.label.replace(/\s+/g, " "),
      url: normalizedUrl.url,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
    },
  };
}

export const loginSchema = z.object({
  identity: z.string().trim().min(3).max(120),
  password: z.string().min(8).max(128).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  phone: phone.optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  service: z.string().trim().max(120).optional().or(z.literal("")),
  budget: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

export const appointmentSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  phone: phone.optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  service: z.string().trim().min(2).max(120).optional().or(z.literal("")),
  preferredDate: z.iso.date(),
  preferredTime: z.enum(appointmentWindows),
  notes: z.string().trim().max(1500).optional().or(z.literal("")),
  website: z.string().max(0).optional(),
});

export const newsletterSchema = z.object({ email: z.email().max(160) });

export const applicationSchema = z.object({
  position: z.string().trim().min(2).max(150),
  name: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  phone,
  experience: z.string().trim().min(1).max(80),
  message: z.string().trim().max(1500).optional().or(z.literal("")),
});
