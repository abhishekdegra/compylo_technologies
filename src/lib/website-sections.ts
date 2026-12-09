import { navItems } from "@/lib/constants";
import { projectPaths } from "@/lib/project-paths";
import { workOfferingSections } from "@/lib/work-offerings";

type SectionDefinition = {
  group: string;
  label: string;
  title?: string;
  text?: string;
  items?: readonly { title: string; text?: string }[];
};

const ctaCopy = "Tell us what you’re building. We’ll bring honest thinking, a clear path and the engineering depth to move it forward.";

export const websiteSections = {
  navigation: { group: "Header & footer", label: "Menu links", items: [...navItems.map(({ label }) => ({ title: label })), { title: "Book a call" }] },
  footerIntro: { group: "Header & footer", label: "Footer introduction", text: "Building clear, scalable digital systems for ambitious businesses." },
  newsletter: { group: "Header & footer", label: "Newsletter signup", title: "Useful ideas, occasionally." },
  homeStack: { group: "Home", label: "Technology strip", title: "Technologies we work with" },
  homeServices: { group: "Home", label: "Featured services", title: "From the first sketch to production.", text: "One team for the interface people use, the software behind it and the infrastructure that keeps it running." },
  homeEngineering: {
    group: "Home", label: "Why Compylo", title: "Built for the day after launch.", text: "We design for the people using your product today and the team that will keep it running tomorrow.",
    items: [
      { title: "Speed you can feel", text: "We protect load times and responsiveness through design, engineering and launch." },
      { title: "Security in the foundation", text: "We plan access, data handling and validation as part of the system from the first release." },
      { title: "Room to keep building", text: "Maintainable code and a clear handover make the next release easier to ship." },
    ],
  },
  homeStats: { group: "Home", label: "Statistics (label and display value)", items: [
    { title: "Projects shipped", text: "50+" }, { title: "Happy clients", text: "30+" },
    { title: "Expert engineers", text: "6+" }, { title: "Average rating", text: "5★" },
  ] },
  homeDelivery: { group: "Home", label: "Delivery overview", title: "See what happens at every stage.", text: "You’ll know what we’re working on, what you’ll get and which decisions are coming next.", items: [
    { title: "Discover", text: "We map your goals, your customers and the constraints up front. Together, we decide what to build first and how to tell if it’s working." },
    { title: "Design", text: "We map the key journeys, prototype the interface and test the decisions that will have the biggest effect on the product." },
    { title: "Engineer", text: "You see working software at each milestone. We build the foundations and integrations alongside the features your users will touch." },
    { title: "Evolve", text: "After launch, we use real performance and usage data to identify where the next improvement will make the biggest difference." },
  ] },
  homeCta: { group: "Home", label: "Enquiry and booking callout", title: "Have something ambitious in mind?", text: ctaCopy },
  servicesCatalogue: { group: "Services", label: "Service catalogue and previews", title: "Find the right capability.", text: "Explore what each service includes, or go straight to a project brief with that service selected." },
  servicesGuide: { group: "Services", label: "Project goal picker", title: "What are you trying to do?", text: "Choose a goal to see how we’d start the work together.",
    items: projectPaths.map(({ title, description }) => ({ title, text: description })) },
  servicesCta: { group: "Services", label: "Enquiry and booking callout", title: "Plan your next release.", text: "Tell us what you’re building or improving. We’ll work through the scope, milestones and handover with you." },
  workOfferings: { group: "Work", label: "Offerings explorer", title: "What can we build for you?", text: "Explore the websites, apps, software, AI systems and growth services we offer, with examples of what each can include." },
  ...workOfferingSections,
  workConcepts: { group: "Work", label: "Example concepts (when there are no published projects)", title: "What we could build for you.", text: "Try a concept to see how the product handles a common task.", items: [
    { title: "A clearer path to an enquiry.", text: "A service website with straightforward navigation, focused landing pages and a short enquiry form." },
    { title: "Booking, made simpler.", text: "A mobile flow that lets customers choose a slot, confirm their booking and find it again in seconds." },
    { title: "One place to see what needs action.", text: "An operations dashboard for reviewing requests, tracking handoffs and spotting where work is getting stuck." },
    { title: "Storefronts built to convert.", text: "A fast e-commerce store with live variant selection, clean cart drawers and streamlined checkout." },
    { title: "Instant answers, day and night.", text: "An AI chat and voice assistant that qualifies leads, answers product questions and books calls automatically." },
    { title: "Campaigns tracked to revenue.", text: "Meta and Instagram ad funnels paired with technical SEO so every click, lead and conversion is measurable." },
  ] },
  workCta: { group: "Work", label: "Enquiry and booking callout", title: "Have a product in mind?", text: ctaCopy },
  aboutStory: { group: "About", label: "Company story and timeline", title: "One team, from the first decision to handover.", text: "We started Compylo in Jaipur to bring product strategy, design and engineering into one conversation. That gives clients a direct line to the people making decisions about their product.",
    items: [
      { title: "Understand", text: "Define the problem and agree what success looks like." },
      { title: "Build", text: "Design and engineer together, with working software to review along the way." },
      { title: "Hand over", text: "Share the system, its documentation and what to improve next." },
    ],
  },
  aboutValues: { group: "About", label: "Company principles", title: "What guides the work.", items: [
    { title: "Clarity over noise", text: "We make the work, decisions and trade-offs understandable. Clear products begin with clear thinking." },
    { title: "Quality is a habit", text: "Security, accessibility, performance and maintainability are part of the definition of done." },
    { title: "Direct collaboration", text: "Clients work directly with the people shaping and building the product." },
    { title: "Systems, not patches", text: "We solve the underlying problem and build foundations that support what comes next." },
    { title: "Craft with purpose", text: "Distinctive design matters when it improves comprehension, confidence and ease of use." },
    { title: "Technology with judgment", text: "We choose tools that fit the project and that the team can maintain." },
  ] },
  aboutCta: { group: "About", label: "Enquiry and booking callout", title: "Let’s build work we’re both proud to put our names on.", text: ctaCopy },
  teamDisciplines: { group: "Team", label: "Team disciplines", title: "Who you’ll work with.", text: "Design, engineering and delivery stay in the same conversation, from early decisions to launch.", items: [
    { title: "Design & strategy", text: "Shape the product, map the user journey and turn the riskiest ideas into prototypes." },
    { title: "Engineering", text: "Build the interfaces, APIs and infrastructure that make the product work in production." },
    { title: "Delivery", text: "Keep priorities clear, share progress and make sure the next release has a plan." },
  ] },
  teamLife: {
    group: "Team", label: "Life at Compylo", title: "Life at Compylo.",
    text: "We bring design, engineering and delivery together from the first decisions through handover. Here’s what that means in practice.",
    items: [
      { title: "Based in Jaipur, mostly remote", text: "We’re based in Jaipur, India, and most of the team works from home." },
      { title: "Monday to Friday", text: "Our regular work week runs from Monday through Friday." },
      { title: "Direct access to the team", text: "We’re a small team. Clients work directly with the people shaping and building their product." },
      { title: "Design and engineering together", text: "Designers and engineers work together on the decisions that shape the product, from early ideas through launch." },
      { title: "Working software to review", text: "We share working software at milestones so you can see what’s ready and what comes next." },
      { title: "A clear handover", text: "We share the system, its documentation and what to improve next." },
    ],
  },
  teamCta: { group: "Team", label: "Enquiry and booking callout", title: "Talk to the people who’ll build it.", text: ctaCopy },
  careersBenefits: { group: "Careers", label: "Life at Compylo", title: "Life at Compylo.", items: [
    { title: "Meaningful ownership", text: "Own decisions and see how your work shapes the product." },
    { title: "Room to think", text: "The space and trust to solve problems with good judgment." },
    { title: "Flexible work", text: "A practical blend of in-person collaboration and remote focus." },
    { title: "Sustainable pace", text: "Ambition without making chaos or burnout part of the culture." },
  ] },
  contactChannels: { group: "Contact", label: "Direct contact links" },
  bookingAgenda: { group: "Booking", label: "What to expect", title: "A useful conversation from the first minute." },
} satisfies Record<string, SectionDefinition>;

export type WebsiteSectionKey = keyof typeof websiteSections;
export type SectionItem = { enabled: boolean; title: string; text: string };
export type WebsiteSection = SectionItem & { items: SectionItem[] };
export type WebsiteSections = Record<WebsiteSectionKey, WebsiteSection>;
export const websiteSectionKeys = Object.keys(websiteSections) as WebsiteSectionKey[];

export function isWebsiteSection(key: string): key is WebsiteSectionKey {
  return Object.hasOwn(websiteSections, key);
}

export function getSectionDefinition(key: WebsiteSectionKey): SectionDefinition {
  return websiteSections[key];
}

export function sectionDefaults(key: WebsiteSectionKey): WebsiteSection {
  const definition = getSectionDefinition(key);
  return {
    enabled: true,
    title: definition.title ?? "",
    text: definition.text ?? "",
    items: (definition.items ?? []).map(({ title, text }) => ({ enabled: true, title, text: text ?? "" })),
  };
}
