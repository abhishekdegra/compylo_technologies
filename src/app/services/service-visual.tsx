import type { ReactNode } from "react";

const visuals: Record<string, ReactNode> = {
  "web-engineering": <>
    <rect x="42" y="46" width="194" height="102" rx="10" opacity=".28" />
    <rect x="59" y="33" width="198" height="105" rx="10" fill="currentColor" fillOpacity=".06" />
    <path d="M59 54h198M73 44h2m7 0h2m7 0h2" />
    <rect x="75" y="66" width="100" height="43" rx="5" fill="currentColor" fillOpacity=".19" />
    <path d="M88 81h64m-64 11h43m57-18h50m-50 14h35m-35 14h43M76 121h163" opacity=".65" />
  </>,
  "mobile-applications": <>
    <rect x="86" y="21" width="81" height="139" rx="15" fill="currentColor" fillOpacity=".08" />
    <path d="M114 31h25M117 149h20" />
    <rect x="97" y="46" width="58" height="35" rx="6" fill="currentColor" fillOpacity=".15" />
    <path d="M99 95h36m-36 12h49m-49 12h32" opacity=".55" />
    <rect x="148" y="68" width="81" height="53" rx="8" fill="currentColor" fillOpacity=".2" />
    <path d="m161 96 7 7 13-15m8 5h25m-25 9h18" />
  </>,
  "ai-automation": <>
    <path d="M68 53h28l23 25m-51 52h28l23-25m48-14h35l18-23m-18 23 18 23" opacity=".62" />
    <circle cx="57" cy="53" r="11" fill="currentColor" fillOpacity=".1" />
    <circle cx="57" cy="130" r="11" fill="currentColor" fillOpacity=".1" />
    <rect x="119" y="68" width="48" height="48" rx="11" fill="currentColor" fillOpacity=".14" />
    <path d="m143 77 3 10 10 5-10 4-3 10-4-10-10-4 10-5Z" />
    <rect x="219" y="49" width="28" height="28" rx="7" /><rect x="219" y="108" width="28" height="28" rx="7" />
    <path d="m226 122 5 5 9-10m-12-54h10" />
  </>,
  "cloud-devops": <>
    <rect x="48" y="58" width="45" height="40" rx="8" /><rect x="119" y="58" width="45" height="40" rx="8" />
    <path d="M93 78h26m45 0h27m-8-7 8 7-8 7m-121-10 7 7 11-12m52 7h20" />
    <path d="m196 72 31-14 31 14-31 14Zm0 15 31 14 31-14m-62 15 31 14 31-14" fill="currentColor" fillOpacity=".12" />
    <path d="M68 112v18h159v-9" opacity=".38" />
  </>,
  "product-design": <>
    <rect x="49" y="32" width="192" height="114" rx="10" fill="currentColor" fillOpacity=".06" />
    <path d="M49 53h192" opacity=".5" />
    <rect x="64" y="67" width="70" height="44" rx="6" fill="currentColor" fillOpacity=".15" />
    <rect x="146" y="67" width="78" height="19" rx="5" /><rect x="146" y="93" width="78" height="18" rx="5" opacity=".45" />
    <circle cx="73" cy="126" r="5" fill="currentColor" /><circle cx="89" cy="126" r="5" opacity=".65" /><circle cx="105" cy="126" r="5" opacity=".35" />
    <path d="m182 104 14 39 7-15 17-6Z" fill="currentColor" fillOpacity=".35" />
  </>,
  "digital-growth": <>
    <path d="M52 40v105h196M52 112h196M52 79h196M52 46h196" opacity=".26" />
    <path d="M72 144v-24h24v24m17 0v-39h24v39m17 0V88h24v56m17 0V68h24v76" fill="currentColor" fillOpacity=".14" />
    <path d="m72 105 52-26 25 3 67-46m-16 1 16-1-6 14" />
    <circle cx="124" cy="79" r="4" fill="currentColor" /><circle cx="149" cy="82" r="4" fill="currentColor" />
  </>,
};

export function ServiceVisual({ slug, className }: { slug: string; className?: string }) {
  const art = Object.hasOwn(visuals, slug) ? visuals[slug] : visuals["web-engineering"];
  return <svg className={className} width="300" height="180" viewBox="0 0 300 180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{art}</svg>;
}
