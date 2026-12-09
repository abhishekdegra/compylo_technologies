export const maxWorkOfferings = 12;

export const workOfferingKeys = ["workWebsites", "workApps", "workSoftware", "workAI", "workGrowth"] as const;

export const workOfferingSections = {
  workWebsites: {
    group: "Work", label: "Website offerings", title: "Websites", text: "Give customers a clear path from discovering your business to making an enquiry, booking or purchase.",
    items: [
      { title: "Real estate", text: "Showcase properties with searchable listings, floor plans, location maps and enquiries for each listing." },
      { title: "Cafés & restaurants", text: "Put menus, opening hours and directions within reach. Add table reservations, pickup orders or WhatsApp enquiries." },
      { title: "Hotels & resorts", text: "Show rooms, amenities and local experiences, with direct reservation enquiries or an integrated booking engine." },
      { title: "Coaching institutes", text: "Explain courses, faculty, batches and results, with enquiry forms and demo-class registration." },
      { title: "Schools", text: "Make admissions, notices, facilities and school policies easy for parents to find on any device." },
      { title: "Car rentals", text: "Let customers browse your fleet, compare rental options and request a vehicle by date and pickup location." },
      { title: "Car detailing & wash", text: "Show detailing packages, before-and-after galleries and service locations, with a simple appointment flow." },
      { title: "E-commerce", text: "Sell through a storefront with product filters, checkout, payments and order tracking." },
    ],
  },
  workApps: {
    group: "Work", label: "Mobile app offerings", title: "Mobile apps", text: "Put repeat tasks within reach with focused Android and iOS experiences for customers and teams.",
    items: [
      { title: "Booking & service apps", text: "Let customers pick a slot, pay, reschedule and get appointment reminders." },
      { title: "Shopping apps", text: "Build a mobile store with saved products, checkout, delivery updates and easy reordering." },
      { title: "Learning apps", text: "Organise lessons, quizzes and assignments so learners can follow their progress." },
      { title: "Field operations apps", text: "Give on-site teams job lists, checklists, photo uploads and status updates on their phones." },
    ],
  },
  workSoftware: {
    group: "Work", label: "Business software offerings", title: "Business software", text: "Bring scattered records and manual follow-ups into software that fits the way your team works.",
    items: [
      { title: "Customer relationship management (CRM)", text: "Track enquiries, assign leads, schedule follow-ups and see every deal in one sales pipeline." },
      { title: "Hospital management (HMS)", text: "Connect patient registration, appointments, billing and reporting with role-based access for staff." },
      { title: "School & coaching management", text: "Manage admissions, batches, attendance, fees and staff or parent access from one workspace." },
      { title: "Inventory & order management", text: "Track stock, purchases, dispatches and reorder alerts across locations." },
      { title: "Custom portals & dashboards", text: "Give clients or teams their own workspace for documents, approvals, work status and reporting." },
    ],
  },
  workAI: {
    group: "Work", label: "AI offerings", title: "AI & automation", text: "Build assistants and agents around a specific workflow, with clear rules for when to hand over to your team.",
    items: [
      { title: "AI chat assistants", text: "Answer website or store questions from approved content, capture enquiries and pass complex requests to a person." },
      { title: "AI voice calling agents", text: "Handle routine inbound calls or consent-based follow-ups, confirm appointments and route exceptions to staff." },
      { title: "Workflow agents", text: "Connect email, CRMs and internal tools to classify requests, draft replies and queue sensitive actions for approval." },
      { title: "Internal knowledge assistants", text: "Help teams find answers in approved documents and policies, with links back to their sources." },
      { title: "Document processing", text: "Extract details from invoices, forms or PDFs and send uncertain entries to a review queue." },
    ],
  },
  workGrowth: {
    group: "Work", label: "Digital growth offerings", title: "Digital growth", text: "Help the right people discover your business and measure what turns that attention into enquiries and sales.",
    items: [
      { title: "Social media management", text: "Plan content, design creatives, schedule posts and review which topics and formats resonate." },
      { title: "Meta ads", text: "Set up Facebook and Instagram campaigns, test creatives and track leads or purchases." },
      { title: "Google Business Profile (GMB)", text: "Improve your listing with accurate services, photos, hours and a process for managing reviews." },
      { title: "Google Ads", text: "Reach people searching for your services with focused search campaigns and conversion tracking." },
      { title: "SEO & local search", text: "Improve site structure, on-page content and local business visibility to support organic discovery." },
      { title: "Landing pages & analytics", text: "Build campaign pages around one clear action and track where visitors drop off or convert." },
    ],
  },
} satisfies Record<(typeof workOfferingKeys)[number], { group: string; label: string; title: string; text: string; items: { title: string; text: string }[] }>;

export function hasEditableOfferings(key: string) {
  return Object.hasOwn(workOfferingSections, key);
}
