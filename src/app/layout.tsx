import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "./globals.css";
import "./launch.css";
import "./inner-pages.css";
import "./studio-motion.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getCompanySettings } from "@/lib/content";
import { getWebsiteSections, publicNavigation } from "@/lib/website-settings";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://compylotechnologies.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Compylo Technologies — Digital products, engineered with clarity", template: "%s — Compylo Technologies" },
  description: "Jaipur-based software engineering company building high-performance web platforms, mobile apps, AI solutions and secure cloud systems.",
  keywords: ["software company Jaipur", "web development Jaipur", "mobile app development", "AI development company", "cloud services India"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Compylo Technologies",
    title: "Compylo Technologies — Digital products, engineered with clarity",
    description: "Web, mobile, AI and cloud systems built for ambitious businesses.",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/brand/compylo-mark.svg" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f4faff" };

async function PublicHeader() {
  const [sections, company] = await Promise.all([getWebsiteSections(), getCompanySettings()]);
  return <Header {...publicNavigation(sections.navigation)} email={company.email} />;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Suspense fallback={null}><PublicHeader /></Suspense>
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
