import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Compylo Technologies",
    short_name: "Compylo",
    description: "Jaipur-based software engineering company building websites, mobile apps, AI automation, cloud systems and product design.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4faff",
    theme_color: "#0867b0",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
