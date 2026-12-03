import assert from "node:assert/strict";
import { safeImageUrl, safePublicUrl } from "../src/lib/validators";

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

console.log("PASS validator safeImageUrl & safePublicUrl checks (all assertions succeeded)");
