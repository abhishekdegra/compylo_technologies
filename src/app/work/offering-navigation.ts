import { ChartNoAxesCombined, Layers3, PanelsTopLeft, Smartphone, Sparkles } from "lucide-react";
import type { workOfferingKeys } from "@/lib/work-offerings";

export type OfferingKey = (typeof workOfferingKeys)[number];

export const offeringIcons = {
  workWebsites: PanelsTopLeft,
  workApps: Smartphone,
  workSoftware: Layers3,
  workAI: Sparkles,
  workGrowth: ChartNoAxesCombined,
} satisfies Record<OfferingKey, typeof PanelsTopLeft>;

export function offeringTabId(key: OfferingKey) {
  return `offerings-tab-${key}`;
}
