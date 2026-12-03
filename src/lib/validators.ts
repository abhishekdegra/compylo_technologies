import { z } from "zod";
import { appointmentWindows } from "./booking";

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

const socialEntrySchema = z.strictObject({
  enabled: z.boolean(),
  url: optionalSafeUrl,
}).refine((entry) => !entry.enabled || Boolean(entry.url), {
  message: "Enabled social handles must include a valid URL.",
});

export const companySettingsSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(160),
  phone,
  location: z.string().trim().min(1).max(160),
  linkedin: optionalSafeUrl.optional().default(""),
  showSocialLinks: z.boolean().default(true),
  social: z.strictObject({
    linkedin: socialEntrySchema,
    instagram: socialEntrySchema,
    facebook: socialEntrySchema,
    twitter: socialEntrySchema,
    youtube: socialEntrySchema,
    github: socialEntrySchema,
  }),
});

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
