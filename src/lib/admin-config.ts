export type AdminField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "checkbox" | "list" | "url";
  required?: boolean;
  placeholder?: string;
};

export type AdminCollection = {
  label: string;
  singular: string;
  description: string;
  titleKey: string;
  fields: AdminField[];
};

export const adminCollections: Record<string, AdminCollection> = {
  services: {
    label: "Services", singular: "service", titleKey: "title", description: "The capabilities shown across the public website.",
    fields: [
      { key: "title", label: "Title", type: "text", required: true }, { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "eyebrow", label: "Short positioning line", type: "text" }, { key: "summary", label: "Card summary", type: "textarea", required: true },
      { key: "description", label: "Full description", type: "textarea", required: true }, { key: "icon", label: "Icon name", type: "text", placeholder: "Code2" },
      { key: "accent", label: "Accent", type: "text", placeholder: "red" }, { key: "capabilities", label: "Capabilities", type: "list" },
      { key: "order", label: "Display order", type: "number" }, { key: "published", label: "Published", type: "checkbox" },
    ],
  },
  projects: {
    label: "Projects", singular: "project", titleKey: "title", description: "Verified case studies and portfolio projects.",
    fields: [
      { key: "title", label: "Project title", type: "text", required: true }, { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "industry", label: "Industry", type: "text", required: true }, { key: "summary", label: "Summary", type: "textarea", required: true },
      { key: "description", label: "Full story", type: "textarea" }, { key: "services", label: "Services used", type: "list" },
      { key: "imageUrl", label: "Cover image URL", type: "url" }, { key: "projectUrl", label: "Live project URL", type: "url" },
      { key: "order", label: "Display order", type: "number" }, { key: "featured", label: "Featured", type: "checkbox" }, { key: "published", label: "Published", type: "checkbox" },
    ],
  },
  team: {
    label: "Team", singular: "team member", titleKey: "name", description: "People, bios and public profile details.",
    fields: [
      { key: "name", label: "Name", type: "text", required: true }, { key: "role", label: "Role", type: "text", required: true },
      { key: "bio", label: "Short bio", type: "textarea", required: true }, { key: "skills", label: "Skills", type: "list" },
      { key: "imageUrl", label: "Portrait image URL", type: "url" }, { key: "linkedinUrl", label: "LinkedIn URL", type: "url" },
      { key: "order", label: "Display order", type: "number" }, { key: "published", label: "Published", type: "checkbox" },
    ],
  },
  jobs: {
    label: "Careers", singular: "job", titleKey: "title", description: "Open roles shown on the careers page.",
    fields: [
      { key: "title", label: "Job title", type: "text", required: true }, { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "location", label: "Location", type: "text", required: true }, { key: "type", label: "Employment type", type: "text", required: true },
      { key: "experience", label: "Experience", type: "text", required: true }, { key: "summary", label: "Summary", type: "textarea", required: true },
      { key: "description", label: "Full description", type: "textarea", required: true }, { key: "skills", label: "Skills", type: "list" },
      { key: "published", label: "Published", type: "checkbox" },
    ],
  },
  pages: {
    label: "Page heroes", singular: "page", titleKey: "slug", description: "Primary page headings, descriptions and search metadata.",
    fields: [
      { key: "slug", label: "Page key", type: "text", required: true }, { key: "eyebrow", label: "Eyebrow", type: "text", required: true },
      { key: "headline", label: "Headline", type: "text", required: true }, { key: "accent", label: "Accent text", type: "text" },
      { key: "description", label: "Description", type: "textarea", required: true }, { key: "seoTitle", label: "SEO title", type: "text" },
      { key: "seoDescription", label: "SEO description", type: "textarea" },
    ],
  },
};
