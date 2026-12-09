import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { websiteServiceTitle } from "../src/lib/constants";
import { homeHero } from "../src/lib/home-hero";
import { defaultSocialSeeds, normalizeAndValidateSocialUrl } from "../src/lib/social";

const prisma = new PrismaClient();

const services = [
  {
    title: websiteServiceTitle,
    slug: "web-engineering",
    eyebrow: "Fast, accessible, resilient",
    summary: "High-performance websites and web platforms engineered around your users and business goals.",
    description: "From conversion-led marketing sites to complex business platforms, we design and engineer web experiences that remain fast, maintainable and ready to scale.",
    icon: "PanelsTopLeft",
    accent: "red",
    capabilities: ["Product strategy", "UX & UI design", "Next.js development", "CMS & integrations", "Performance engineering"],
    order: 1,
  },
  {
    title: "Mobile Applications",
    slug: "mobile-applications",
    eyebrow: "One product, every screen",
    summary: "Intuitive iOS and Android products with dependable architecture and polished interactions.",
    description: "We build native-quality cross-platform applications, from product discovery and prototyping through app-store launch and continuous improvement.",
    icon: "Smartphone",
    accent: "blue",
    capabilities: ["Flutter", "React Native", "API integration", "Offline-first flows", "App store delivery"],
    order: 2,
  },
  {
    title: "AI & Automation",
    slug: "ai-automation",
    eyebrow: "Useful intelligence, responsibly built",
    summary: "Applied AI systems that remove repetitive work and create better customer experiences.",
    description: "We turn clear business use-cases into secure AI workflows, internal copilots, intelligent search and data-backed automation.",
    icon: "Sparkles",
    accent: "violet",
    capabilities: ["AI product discovery", "LLM applications", "Workflow automation", "Computer vision", "Data pipelines"],
    order: 3,
  },
  {
    title: "Cloud & DevOps",
    slug: "cloud-devops",
    eyebrow: "Infrastructure without the friction",
    summary: "Secure cloud foundations, automated delivery and observability that teams can trust.",
    description: "We design scalable cloud architecture and delivery pipelines that make releases safer, operations clearer and growth easier to manage.",
    icon: "CloudCog",
    accent: "navy",
    capabilities: ["AWS architecture", "CI/CD", "Docker", "Monitoring", "Security hardening"],
    order: 4,
  },
  {
    title: "Product Design",
    slug: "product-design",
    eyebrow: "Clarity before decoration",
    summary: "Research-led UX and distinctive interfaces that make complex products feel simple.",
    description: "Our product design process aligns user needs, business goals and technical realities before a single screen reaches production.",
    icon: "Figma",
    accent: "amber",
    capabilities: ["User research", "Information architecture", "Design systems", "Interactive prototypes", "Usability testing"],
    order: 5,
  },
  {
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
  },
];

const jobs = [
  ["Senior Full Stack Developer", "senior-full-stack-developer", "Jaipur", "Full-time", "3–5 years"],
  ["Mobile App Developer (Flutter)", "mobile-app-developer-flutter", "Jaipur", "Full-time", "1–3 years"],
  ["AI/ML Engineer", "ai-ml-engineer", "Remote", "Full-time", "2–4 years"],
  ["UI/UX Designer", "ui-ux-designer", "Jaipur", "Full-time", "1–3 years"],
  ["Digital Marketing Specialist", "digital-marketing-specialist", "Remote", "Full-time", "1–2 years"],
  ["Content Writer", "content-writer", "Remote", "Part-time", "1+ years"],
];

async function main() {
  const password = process.env.ADMIN_PASSWORD;
  const dbHost = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).hostname : "";
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1", "[::1]"].includes(dbHost);
  const minLength = local ? 8 : 16;
  if (!password || password.length < minLength || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error(`Set ADMIN_PASSWORD explicitly (minimum ${minLength} characters, maximum 72 UTF-8 bytes).`);
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { username: process.env.ADMIN_USERNAME || "admin" },
    update: { passwordHash, active: true, sessionVersion: { increment: 1 } },
    create: {
      username: process.env.ADMIN_USERNAME || "admin",
      email: process.env.ADMIN_EMAIL || "admin@compylotechnologies.in",
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  for (const service of services) {
    await prisma.service.upsert({ where: { slug: service.slug }, update: service, create: service });
  }

  for (const [title, slug, location, type, experience] of jobs) {
    await prisma.job.upsert({
      where: { slug },
      update: {},
      create: {
        title,
        slug,
        location,
        type,
        experience,
        summary: `Join Compylo Technologies as a ${title} and help build thoughtful digital products for ambitious businesses.`,
        description: "You will work with a focused cross-functional team, own meaningful outcomes and contribute to a high standard of engineering and craft.",
        skills: [],
      },
    });
  }

  const companySetting = await prisma.siteSetting.upsert({
    where: { key: "company" },
    update: {},
    create: {
      key: "company",
      value: {
        name: "Compylo Technologies",
        email: "support@compylotechnologies.in",
        phone: "+91 95213 99708",
        location: "Jaipur, Rajasthan, India",
        linkedin: "https://www.linkedin.com/company/compylo-technologies/",
      },
    },
  });

  if ((await prisma.socialLink.count()) === 0) {
    const rawCompany =
      companySetting.value && typeof companySetting.value === "object" && !Array.isArray(companySetting.value)
        ? (companySetting.value as Record<string, unknown>)
        : {};
    const validLinkedin = normalizeAndValidateSocialUrl("linkedin", rawCompany.linkedin);
    await prisma.socialLink.createMany({
      data: defaultSocialSeeds.map((item) =>
        item.platform === "linkedin" && validLinkedin.ok ? { ...item, url: validLinkedin.url } : item,
      ),
      skipDuplicates: true,
    });
  }

  const pages = [
    [homeHero.slug, homeHero.eyebrow, homeHero.headline, homeHero.accent, homeHero.description],
    ["services", "Capabilities", "A complete product team,", "without the handoffs.", "Strategy, product design, software engineering and growth expertise—joined from day one, shaped around the outcome you need."],
    ["about", "About Compylo", "Ambitious technology, built with", "good judgment.", "We are a Jaipur-based team of engineers, designers and strategists building reliable digital products for businesses ready to grow."],
    ["work", "Selected work", "Outcomes over", "output.", "A growing collection of products, platforms and transformations where thoughtful technology created measurable business value."],
    ["team", "The people", "Small team.", "Serious capability.", "Senior engineers, AI specialists, product designers and digital strategists working as one connected team."],
    ["careers", "Careers", "Do the best work of your career—", "so far.", "Work on meaningful digital products, learn with talented people and help shape a company where quality and momentum reinforce each other."],
    ["contact", "Contact", "Let’s make the next move", "a clear one.", "Share the challenge, the idea or even the rough outline. We’ll help you turn it into a practical next step."],
    ["book", "Free discovery call", "Thirty minutes.", "Zero hard sell.", "Bring the goal, the blocker or the half-formed idea. We’ll help clarify the opportunity and the most sensible next step."],
  ];
  for (const [slug, eyebrow, headline, accent, description] of pages) {
    await prisma.pageContent.upsert({ where: { slug }, update: {}, create: { slug, eyebrow, headline, accent, description } });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async () => {
    console.error("Seed failed. Verify the PostgreSQL connection, schema and administrator settings.");
    await prisma.$disconnect();
    process.exit(1);
  });
