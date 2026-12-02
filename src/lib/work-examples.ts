import type { WebsiteSection } from "./website-sections";

const exampleKinds = ["website", "mobile", "operations"] as const;
export type WorkExampleKind = (typeof exampleKinds)[number];

export function enabledWorkExample(section: WebsiteSection, kind: unknown) {
  if (!section.enabled) return undefined;
  return exampleKinds.find((example, index) => example === kind && section.items[index]?.enabled);
}
