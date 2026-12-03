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
import { pageSeoDefaults, SITE_BRAND_NAME } from "@/lib/seo";
import { absoluteUrl, getSiteUrl } from "@/lib/site";
import { getWebsiteSections, publicNavigation } from "@/lib/website-settings";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: SITE_BRAND_NAME,
  title: { default: pageSeoDefaults.home.title, template: `%s | ${SITE_BRAND_NAME}` },
  description: pageSeoDefaults.home.description,
  keywords: ["software company Jaipur", "web development Jaipur", "mobile app development", "AI development company", "cloud services India"],
  formatDetection: { email: false, address: false, telephone: false },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_BRAND_NAME,
    title: pageSeoDefaults.home.title,
    description: pageSeoDefaults.home.description,
    url: absoluteUrl("/"),
    images: [{ url: absoluteUrl("/opengraph-image.png"), width: 1200, height: 630, alt: `${SITE_BRAND_NAME} — Software Company in Jaipur, India` }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageSeoDefaults.home.title,
    description: pageSeoDefaults.home.description,
    images: [absoluteUrl("/opengraph-image.png")],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f4faff" };

async function PublicHeader() {
  const [sections, company] = await Promise.all([getWebsiteSections(), getCompanySettings()]);
  return <Header {...publicNavigation(sections.navigation)} email={company.email} />;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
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
