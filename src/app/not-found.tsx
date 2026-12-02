import Link from "next/link";
import { Compass } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export default function NotFound() {
  return (
    <PageHero art={Compass} eyebrow="404 · Page not found"
      title={<>This route went <span className="text-accent">off-script.</span></>}
      actions={<Link href="/" className="button">Return home</Link>}>
      The page may have moved or the address may be incorrect.
    </PageHero>
  );
}
