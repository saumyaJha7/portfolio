import type { Metadata } from "next";
import Projects from "@/components/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected software projects across backend systems, mobile apps, AI tools and full-stack products.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects — Saumya Jha",
    description:
      "Selected software projects across backend systems, mobile apps, AI tools and full-stack products.",
    url: "/projects",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Saumya Jha — Software Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@SaumyaJ92279765",
    title: "Projects — Saumya Jha",
    description:
      "Selected software projects across backend systems, mobile apps, AI tools and full-stack products.",
    images: ["/opengraph-image"],
  },
};

export default function ProjectsPage() {
  return (
    <>
      <h1 className="sr-only">Projects</h1>
      <Projects showAction={false} />
    </>
  );
}
