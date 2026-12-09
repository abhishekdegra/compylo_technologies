import type { Metadata } from "next";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/manrope/800.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin | Compylo Technologies", template: "%s | Compylo Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
