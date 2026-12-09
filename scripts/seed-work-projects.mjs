import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

export const portfolioProjects = [
  {
    title: "AI Voice Calling Agent",
    slug: "ai-voice-calling-agent",
    industry: "AI & Voice Automation",
    summary: "An autonomous AI agent that makes and handles phone calls for a client business.",
    description: "Built an autonomous voice calling agent that initiates outbound calls and handles customer phone conversations. The system structures call flows and outcomes to support business teams without manual dialing.",
    services: [],
    imageUrl: "/work/ai-voice-calling-agent.webp",
    projectUrl: null,
    order: 1,
    featured: true,
    published: true,
  },
  {
    title: "E-commerce AI Chat Assistant",
    slug: "ecommerce-ai-chat-assistant",
    industry: "E-commerce & AI",
    summary: "An AI chat system built for an e-commerce brand to assist online shoppers.",
    description: "Created a conversational AI chat assistant tailored for an online retail storefront. It helps shoppers browse products and get answers to common storefront questions in real time.",
    services: [],
    imageUrl: "/work/ecommerce-ai-chat-assistant.webp",
    projectUrl: null,
    order: 2,
    featured: false,
    published: true,
  },
  {
    title: "E-commerce Mobile App",
    slug: "ecommerce-mobile-app",
    industry: "E-commerce & Mobile",
    summary: "A mobile shopping app built for customers of an e-commerce brand.",
    description: "Developed a mobile shopping application designed for smooth product browsing and everyday ordering. Focused on clear navigation, product presentation, and dependable checkout flows.",
    services: [],
    imageUrl: "/work/ecommerce-mobile-app.webp",
    projectUrl: null,
    order: 3,
    featured: false,
    published: true,
  },
  {
    title: "Mobile Cover & Wrap Mockup Tool",
    slug: "mobile-cover-wrap-mockup-tool",
    industry: "Interactive Design Tool",
    summary: "Software to preview custom cover and wrap designs directly on phone mockups.",
    description: "Engineered a mockup preview tool that displays mobile cover and wrap designs on device templates. Enables quick comparison across design variants before order placement or production.",
    services: [],
    imageUrl: "/work/mobile-cover-wrap-mockup-tool.webp",
    projectUrl: null,
    order: 4,
    featured: false,
    published: true,
  },
  {
    title: "CRM",
    slug: "crm-platform",
    industry: "Business Operations",
    summary: "Customer relationship management software for organizing leads, contacts, and follow-ups.",
    description: "Built a custom CRM platform to keep customer enquiries, contact records, and pipeline stages in one organized workspace. Helps teams track ongoing conversations and follow-up actions clearly.",
    services: [],
    imageUrl: "/work/crm-platform.webp",
    projectUrl: null,
    order: 5,
    featured: false,
    published: true,
  },
  {
    title: "Hospital Management System (HMS)",
    slug: "hospital-management-system",
    industry: "Healthcare Operations",
    summary: "Structured software supporting hospital schedules, records, and day-to-day administration.",
    description: "Developed a hospital management system to organize appointment scheduling, patient administration, and departmental workflows. Designed for clear access to daily operational records.",
    services: [],
    imageUrl: "/work/hospital-management-system.webp",
    projectUrl: null,
    order: 6,
    featured: false,
    published: true,
  },
  {
    title: "Coaching Management Software",
    slug: "coaching-management-software",
    industry: "Education & Operations",
    summary: "Operations and batch scheduling software built for a coaching business.",
    description: "Created management software tailored for a coaching business to coordinate classes, batch schedules, and everyday administration from a single interface.",
    services: [],
    imageUrl: "/work/coaching-management-software.webp",
    projectUrl: null,
    order: 7,
    featured: false,
    published: true,
  },
];

function loadEnvValue(file, key) {
  try {
    const content = readFileSync(file, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)$`));
      if (match) return match[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return undefined;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const targetArg = process.argv.find((arg) => arg.startsWith("--target="));
  const target = targetArg ? targetArg.split("=")[1] : "";
  if (!["local", "neon"].includes(target)) {
    console.error("Specify --target=local or --target=neon");
    process.exit(1);
  }
  const envFile = target === "neon" ? ".env.local" : ".env";
  const dbUrl = loadEnvValue(envFile, "DIRECT_URL") || loadEnvValue(envFile, "DATABASE_URL");
  if (!dbUrl) {
    console.error(`DIRECT_URL or DATABASE_URL not found in ${envFile}`);
    process.exit(1);
  }
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  try {
    for (const project of portfolioProjects) {
      await prisma.project.upsert({
        where: { slug: project.slug },
        update: project,
        create: project,
      });
    }
    const count = await prisma.project.count();
    console.log(`Seeded 7 portfolio projects to ${target} database (total rows in Project: ${count}).`);
  } finally {
    await prisma.$disconnect();
  }
}
