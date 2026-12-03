import { createDefaultSocial } from "@/lib/social";

const defaultLinkedin = "https://www.linkedin.com/company/compylo-technologies/";

export const company = {
  name: "Compylo Technologies",
  shortName: "Compylo",
  email: "support@compylotechnologies.in",
  phone: "+91 95213 99708",
  phoneHref: "+919521399708",
  location: "Jaipur, Rajasthan, India",
  linkedin: defaultLinkedin,
  showSocialLinks: true,
  social: createDefaultSocial(defaultLinkedin),
  founded: "2026",
};

export const websiteServiceTitle = "Website Design & Development";

export const navItems = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export const technologies = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "Flutter",
  "AWS",
  "PostgreSQL",
  "Docker",
  "TensorFlow",
  "OpenAI",
  "Figma",
];
