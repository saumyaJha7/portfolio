import type { Metadata } from "next";
import Writing from "@/components/writing";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Short explainers on systems I find interesting, written for builders.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Writing — Saumya Jha",
    description:
      "Short explainers on systems I find interesting, written for builders.",
    url: "/blog",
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
    title: "Writing — Saumya Jha",
    description:
      "Short explainers on systems I find interesting, written for builders.",
    images: ["/opengraph-image"],
  },
};

export default function BlogPage() {
  return (
    <>
      <h1 className="sr-only">Writing</h1>
      <Writing />
    </>
  );
}
