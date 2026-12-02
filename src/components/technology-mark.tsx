import Image from "next/image";

export const technologyMarks = [
  { id: "figma", name: "Figma" },
  { id: "react", name: "React" },
  { id: "postgresql", name: "PostgreSQL" },
  { id: "mysql", name: "MySQL" },
  { id: "nodejs", name: "Node.js" },
  { id: "docker", name: "Docker" },
  { id: "typescript", name: "TypeScript" },
  { id: "nextjs", name: "Next.js" },
  { id: "flutter", name: "Flutter" },
  { id: "python", name: "Python" },
];

export function TechnologyMark({ id, size = 28 }: { id: string; size?: number }) {
  return <Image src={`/tech/${id}.svg`} alt="" width={size} height={size} unoptimized />;
}
