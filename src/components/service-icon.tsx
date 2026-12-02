import {
  ChartNoAxesCombined,
  CloudCog,
  Code2,
  Figma,
  PanelsTopLeft,
  Smartphone,
  Sparkles,
} from "lucide-react";

const icons = { ChartNoAxesCombined, CloudCog, Code2, Figma, PanelsTopLeft, Smartphone, Sparkles };

export function ServiceIcon({ name, size = 24 }: { name: string; size?: number }) {
  const Icon = icons[name as keyof typeof icons] || Code2;
  return <Icon size={size} strokeWidth={1.8} />;
}
