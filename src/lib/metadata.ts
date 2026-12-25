import type { Metadata } from "next";

export function pageMetadata(title: string, description: string, url: string): Metadata {
  const social = { title: title + " — Saumya Jha", description, images: ["/opengraph-image"] };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...social, url, type: "website" },
    twitter: { ...social, creator: "@SaumyaJ92279765", card: "summary_large_image" },
  };
}
