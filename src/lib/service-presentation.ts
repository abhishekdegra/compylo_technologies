import type { WorkExampleKind } from "./work-examples";

type ServicePresentation = {
  label: string;
  tone: string;
  stages: readonly [string, string, string];
  fit?: {
    audience: string;
    delivery: string;
    milestone: string;
    example?: WorkExampleKind;
  };
};

const presentations = {
  "web-engineering": {
    label: "Web", tone: "mint", stages: ["Discover the offer", "Explore the site", "Send an enquiry"],
    fit: { audience: "Businesses launching a site or improving the path from visit to enquiry.",
      delivery: "A responsive website or web platform with the forms and integrations it needs.",
      milestone: "Agree on the sitemap and prototype the first key journey.", example: "website" },
  },
  "mobile-applications": {
    label: "Mobile", tone: "lilac", stages: ["Choose a service", "Pick a time", "Confirm in app"],
    fit: { audience: "Teams taking a repeated customer task, such as booking or tracking, to mobile.",
      delivery: "A mobile app with the core flow and the backend it needs.",
      milestone: "Review a clickable prototype of the main task on a phone.", example: "mobile" },
  },
  "ai-automation": {
    label: "AI", tone: "aqua", stages: ["Capture a request", "Run the workflow", "Review the result"],
    fit: { audience: "Teams spending time on repetitive intake, document review or internal requests.",
      delivery: "An integrated workflow with clear review steps and exception handling.",
      milestone: "Test one workflow with representative inputs and agree when a person should review it.", example: "operations" },
  },
  "cloud-devops": {
    label: "Cloud", tone: "blue", stages: ["Commit a change", "Build and test", "Deploy safely"],
    fit: { audience: "Teams that need more predictable deployments or clearer production monitoring.",
      delivery: "A documented deployment pipeline, environment setup and monitoring.",
      milestone: "Review the existing release flow and confirm the path to a staging deployment." },
  },
  "product-design": {
    label: "Design", tone: "rose", stages: ["Map the journey", "Test a prototype", "Hand off the design"],
    fit: { audience: "Founders testing an idea or teams redesigning a confusing customer journey.",
      delivery: "User flows, an interactive prototype and reusable design components.",
      milestone: "Map the main journey and review the first low-fidelity prototype.", example: "mobile" },
  },
  "digital-growth": {
    label: "Growth", tone: "gold", stages: ["Measure traffic", "Test a change", "Track conversion"],
    fit: { audience: "Businesses with a site that want more qualified enquiries or clearer reporting.",
      delivery: "A measurement plan and prioritised improvements for search and conversion.",
      milestone: "Agree on a baseline, the conversion events and the first change to test.", example: "website" },
  },
} satisfies Record<string, ServicePresentation>;

export function getServicePresentation(slug: string, title: string): ServicePresentation {
  if (Object.hasOwn(presentations, slug)) return presentations[slug as keyof typeof presentations];
  return { label: title, tone: "mint", stages: ["Define the goal", "Plan the work", "Review the release"] };
}
