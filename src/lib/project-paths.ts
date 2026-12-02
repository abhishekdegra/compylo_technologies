import type { WebsiteSection } from "@/lib/website-sections";

export const projectPaths = [
  {
    id: "launch",
    title: "Build something new",
    description: "Go from an idea to a product people can begin using.",
    steps: ["Define the first release", "Prototype the core journey", "Build, test and launch"],
    prompt: "What would you like to launch, and who will use it?",
  },
  {
    id: "extend",
    title: "Extend your team",
    description: "Add design or engineering capacity to an existing roadmap.",
    steps: ["Identify capacity gaps", "Agree priorities and ownership", "Start shipping with your team"],
    prompt: "Which part of your roadmap needs extra capacity or specialist skills?",
  },
  {
    id: "improve",
    title: "Improve what’s live",
    description: "Make an existing site, app or workflow easier to use and maintain.",
    steps: ["Review the current system", "Prioritise the fixes", "Release and measure the change"],
    prompt: "What’s live today, and what do you want to improve first?",
  },
] as const;

export function visibleProjectPaths(section: WebsiteSection) {
  if (!section.enabled) return [];
  return projectPaths.flatMap((path, index) => {
    const item = section.items[index];
    return item.enabled ? [{ ...path, title: item.title, description: item.text }] : [];
  });
}

export type VisibleProjectPath = ReturnType<typeof visibleProjectPaths>[number];
