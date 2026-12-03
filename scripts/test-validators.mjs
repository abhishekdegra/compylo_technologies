import assert from "node:assert/strict";
import { normalizeAndValidateSocialUrl } from "../src/lib/social";
import { safeImageUrl, safePublicUrl, validateSocialLinkInput } from "../src/lib/validators";

// Valid same-origin /work/ paths
assert.equal(safeImageUrl("/work/sandstone-residence.webp"), "/work/sandstone-residence.webp");
assert.equal(safeImageUrl("/work/ai-voice-calling-agent.webp"), "/work/ai-voice-calling-agent.webp");
assert.equal(safeImageUrl("/work/nested/preview_01.png"), "/work/nested/preview_01.png");
assert.equal(safeImageUrl("/work/sample.jpg"), "/work/sample.jpg");
assert.equal(safeImageUrl("  /work/trimmed.webp  "), "/work/trimmed.webp");

// Valid external HTTPS URLs (existing Unsplash & LinkedIn rules)
assert.equal(safeImageUrl("https://images.unsplash.com/photo-123?w=800"), "https://images.unsplash.com/photo-123?w=800");
assert.equal(safeImageUrl("https://media.linkedin.com/dms/image/abc"), "https://media.linkedin.com/dms/image/abc");

// Rejected relative paths (traversal, protocol-relative, wrong folder/extension, query/hash)
assert.equal(safeImageUrl("/work/../secret.webp"), null);
assert.equal(safeImageUrl("/work/%2e%2e/secret.webp"), null);
assert.equal(safeImageUrl("//evil.com/work/fake.webp"), null);
assert.equal(safeImageUrl("work/no-leading-slash.webp"), null);
assert.equal(safeImageUrl("/other/image.webp"), null);
assert.equal(safeImageUrl("/work/vector.svg"), null);
assert.equal(safeImageUrl("/work/anim.gif"), null);
assert.equal(safeImageUrl("/work/image.webp?foo=bar"), null);
assert.equal(safeImageUrl("/work/image.webp#hash"), null);
assert.equal(safeImageUrl("/work//double-slash.webp"), null);

// Rejected external URLs (non-allowlisted host, http, port, hash, javascript)
assert.equal(safeImageUrl("http://images.unsplash.com/photo-1"), null);
assert.equal(safeImageUrl("https://evil.example.com/work/a.webp"), null);
assert.equal(safeImageUrl("https://images.unsplash.com:8443/photo-1"), null);
assert.equal(safeImageUrl("https://images.unsplash.com/photo-1#top"), null);
assert.equal(safeImageUrl("javascript:alert(1)"), null);
assert.equal(safePublicUrl("javascript:alert(1)"), null);

// Valid social link URLs + normalization (trim, fragment & tracking strip, id kept only for facebook profile.php)
assert.deepEqual(
  normalizeAndValidateSocialUrl("linkedin", "  https://www.linkedin.com/company/compylo-technologies/?utm_source=test#top  "),
  { ok: true, url: "https://www.linkedin.com/company/compylo-technologies/" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("instagram", "https://www.instagram.com/compylo.technologies/?igsh=abc&id=999#bio"),
  { ok: true, url: "https://www.instagram.com/compylo.technologies/" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("facebook", "https://www.facebook.com/profile.php?id=61591557579131&fbclid=xyz#top"),
  { ok: true, url: "https://www.facebook.com/profile.php?id=61591557579131" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("facebook", "https://fb.com/compylo?id=42&utm_campaign=x"),
  { ok: true, url: "https://fb.com/compylo" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("x", "https://x.com/compylo?s=20&t=xyz"),
  { ok: true, url: "https://x.com/compylo" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("youtube", "https://youtu.be/dQw4w9WgXcQ?si=abc123&t=12"),
  { ok: true, url: "https://youtu.be/dQw4w9WgXcQ" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("whatsapp", "https://wa.me/919521399708?utm_medium=web"),
  { ok: true, url: "https://wa.me/919521399708" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("github", "https://github.com/compylo-technologies?ref=footer"),
  { ok: true, url: "https://github.com/compylo-technologies" },
);
assert.deepEqual(
  normalizeAndValidateSocialUrl("other", "https://docs.compylo.example/guides?id=12&utm_source=nav#sec"),
  { ok: true, url: "https://docs.compylo.example/guides" },
);

// Rejected social links (non-HTTPS, dangerous schemes, look-alike & path-spoofed hosts, over-length, bad params)
for (const [platform, badUrl] of [
  ["instagram", "http://www.instagram.com/compylo.technologies/"],
  ["instagram", "javascript:alert(1)"],
  ["facebook", "data:text/html,<script>alert(1)</script>"],
  ["linkedin", "mailto:support@compylotechnologies.in"],
  ["instagram", "https://instagram.com.evil.com/compylo"],
  ["instagram", "https://evil.com/instagram.com"],
  ["facebook", "https://facebook.com.phishing.org/profile.php?id=123"],
  ["facebook", "https://www.facebook.com/profile.php"],
  ["linkedin", "https://x.com/compylo"],
  ["whatsapp", "https://whatsapp.com/channel/123"],
  ["instagram", "https://user:pass@www.instagram.com/compylo/"],
  ["other", "https://localhost:3000/test"],
  ["other", "https://127.0.0.1/admin"],
  ["github", `https://github.com/${"a".repeat(290)}`],
]) {
  const res = normalizeAndValidateSocialUrl(platform, badUrl);
  assert.equal(res.ok, false, `Expected failure for ${platform}: ${badUrl}`);
}

assert.equal(
  validateSocialLinkInput({
    platform: "linkedin",
    label: "  LinkedIn   Official  ",
    url: "https://www.linkedin.com/company/compylo-technologies/",
    isActive: true,
  }).ok,
  true,
);
assert.equal(
  validateSocialLinkInput({
    platform: "linkedin",
    label: "",
    url: "https://www.linkedin.com/company/compylo-technologies/",
    isActive: true,
  }).ok,
  false,
);
assert.equal(
  validateSocialLinkInput({
    platform: "instagram",
    label: "Instagram",
    url: "https://instagram.com.evil.com/compylo",
    isActive: true,
  }).ok,
  false,
);

console.log("PASS validator safeImageUrl, safePublicUrl, and social link checks (all assertions succeeded)");
