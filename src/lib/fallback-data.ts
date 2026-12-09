import { websiteServiceTitle } from "@/lib/constants";

export type PublicService = {
  id: string;
  title: string;
  slug: string;
  eyebrow: string | null;
  summary: string;
  description: string;
  icon: string;
  accent: string;
  capabilities: string[];
  order: number;
  published: boolean;
};

export type PublicJob = {
  id: string;
  title: string;
  slug: string;
  location: string;
  type: string;
  experience: string;
  summary: string;
  description: string;
  skills: string[];
  published: boolean;
};

export type PublicProject = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  industry: string;
  services: string[];
  imageUrl: string | null;
  projectUrl: string | null;
  featured: boolean;
  published: boolean;
  order: number;
};

export type PublicTeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  linkedinUrl: string | null;
  skills: string[];
  order: number;
  published: boolean;
};

export const fallbackServices: PublicService[] = [
  {
    id: "web-engineering",
    title: websiteServiceTitle,
    slug: "web-engineering",
    eyebrow: "Fast, accessible, resilient",
    summary: "High-performance websites and web platforms engineered around your users and business goals.",
    description: "From conversion-led marketing sites to complex business platforms, we design and engineer web experiences that remain fast, maintainable and ready to scale.",
    icon: "PanelsTopLeft",
    accent: "red",
    capabilities: ["Product strategy", "UX & UI design", "Next.js development", "CMS & integrations", "Performance engineering"],
    order: 1,
    published: true,
  },
  {
    id: "mobile-applications",
    title: "Mobile Applications",
    slug: "mobile-applications",
    eyebrow: "One product, every screen",
    summary: "Intuitive iOS and Android products with dependable architecture and polished interactions.",
    description: "We build native-quality cross-platform applications, from product discovery and prototyping through app-store launch and continuous improvement.",
    icon: "Smartphone",
    accent: "blue",
    capabilities: ["Flutter", "React Native", "API integration", "Offline-first flows", "App store delivery"],
    order: 2,
    published: true,
  },
  {
    id: "ai-automation",
    title: "AI & Automation",
    slug: "ai-automation",
    eyebrow: "Useful intelligence, responsibly built",
    summary: "Applied AI systems that remove repetitive work and create better customer experiences.",
    description: "We turn clear business use-cases into secure AI workflows, internal copilots, intelligent search and data-backed automation.",
    icon: "Sparkles",
    accent: "violet",
    capabilities: ["AI product discovery", "LLM applications", "Workflow automation", "Computer vision", "Data pipelines"],
    order: 3,
    published: true,
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    slug: "cloud-devops",
    eyebrow: "Infrastructure without the friction",
    summary: "Secure cloud foundations, automated delivery and observability that teams can trust.",
    description: "We design scalable cloud architecture and delivery pipelines that make releases safer, operations clearer and growth easier to manage.",
    icon: "CloudCog",
    accent: "navy",
    capabilities: ["AWS architecture", "CI/CD", "Docker", "Monitoring", "Security hardening"],
    order: 4,
    published: true,
  },
  {
    id: "product-design",
    title: "Product Design",
    slug: "product-design",
    eyebrow: "Clarity before decoration",
    summary: "Research-led UX and distinctive interfaces that make complex products feel simple.",
    description: "Our product design process aligns user needs, business goals and technical realities before a single screen reaches production.",
    icon: "Figma",
    accent: "amber",
    capabilities: ["User research", "Information architecture", "Design systems", "Interactive prototypes", "Usability testing"],
    order: 5,
    published: true,
  },
  {
    id: "digital-growth",
    title: "Digital Growth",
    slug: "digital-growth",
    eyebrow: "Built to be found and chosen",
    summary: "Performance ads, e-commerce management, social media marketing and technical SEO engineered for measurable business growth.",
    description: "From Meta & Instagram ad campaigns and complete e-commerce store management to social media growth, Google Ads, technical SEO and conversion analytics—we manage the full digital growth engine that brings qualified customers and revenue.",
    icon: "ChartNoAxesCombined",
    accent: "green",
    capabilities: [
      "Meta & Instagram Ads",
      "Google Ads & PPC",
      "Social media management",
      "E-commerce management",
      "Technical SEO",
      "Conversion optimisation",
      "Content & reels strategy",
      "Analytics & ROAS tracking",
    ],
    order: 6,
    published: true,
  },
];

export const fallbackJobs: PublicJob[] = [
  ["Senior Full Stack Developer", "senior-full-stack-developer", "Jaipur", "Full-time", "3–5 years"],
  ["Mobile App Developer (Flutter)", "mobile-app-developer-flutter", "Jaipur", "Full-time", "1–3 years"],
  ["AI/ML Engineer", "ai-ml-engineer", "Remote", "Full-time", "2–4 years"],
  ["UI/UX Designer", "ui-ux-designer", "Jaipur", "Full-time", "1–3 years"],
  ["Digital Marketing Specialist", "digital-marketing-specialist", "Remote", "Full-time", "1–2 years"],
  ["Content Writer", "content-writer", "Remote", "Part-time", "1+ years"],
].map(([title, slug, location, type, experience]) => ({
  id: slug,
  title,
  slug,
  location,
  type,
  experience,
  summary: `Join Compylo Technologies as a ${title} and help build thoughtful digital products for ambitious businesses.`,
  description: "You will work with a focused cross-functional team, own meaningful outcomes and contribute to a high standard of engineering and craft.",
  skills: [],
  published: true,
}));
