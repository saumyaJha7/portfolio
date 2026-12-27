import type { Metadata, Viewport } from "next";
import { themeScript } from "@/desktop/theme";
import { site } from "@/lib/content";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const description =
  "Software engineer building backend systems, full-stack products, mobile apps, cloud infrastructure and AI-powered tools. Open to internships and full-time roles.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saumyajha.xyz"),
  title: {
    default: "Saumya Jha — Software Engineer | SaumyaOS",
    template: "%s — Saumya Jha",
  },
  description,
  keywords: [
    "Saumya Jha",
    "software engineer",
    "backend engineer",
    "full stack developer",
    "system design",
    "React Native",
    "Next.js",
    "Supabase",
    "AWS",
    "GenAI",
    "portfolio",
  ],
  authors: [{ name: "Saumya Jha", url: "https://saumyajha.xyz" }],
  creator: "Saumya Jha",
  publisher: "Saumya Jha",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "SaumyaOS",
    title: "Saumya Jha — Software Engineer",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Saumya Jha — Software Engineer",
    description,
    creator: "@SaumyaJ92279765",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#f63b58",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: site.name,
              url: site.url,
              jobTitle: site.role,
              description,
              email: site.email,
              sameAs: [site.github, site.linkedin, site.x, site.leetcode],
            }).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        {/* The insights script is only served on Vercel deployments. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
