"use client";

import { SectionHead } from "@/components/section-head";
import { Highlight } from "@/components/ui/highlight";
import { BlogCard } from "@/components/blog-card";

const posts = [
  {
    id: "1",
    title: "How WhatsApp works even without internet?",
    imageUrl: "/blog02Cover.png",
    articleUrl:
      "https://medium.com/@jhasaumya554/how-whatsapp-works-even-without-internet-eedd556f76a0",
  },
  {
    id: "2",
    title: "Why React is fast: understanding React internals",
    imageUrl: "/blog01Cover.png",
    articleUrl:
      "https://medium.com/@jhasaumya554/why-react-is-fast-understanding-react-internals-ee67e84f1f7a",
  },
];

export default function Writing({ limit }: { limit?: number } = {}) {
  const visible = typeof limit === "number" ? posts.slice(0, limit) : posts;
  const isPreview = typeof limit === "number";

  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="blog-title"
        eyebrow="04 — Writing"
        title="Thoughts and writing"
        action={isPreview ? { label: "All writing", href: "/blog" } : undefined}
      >
        Short explainers on <Highlight>systems I find interesting</Highlight>,
        written for builders.
      </SectionHead>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {visible.map((post, index) => (
          <BlogCard
            key={post.id}
            {...post}
            priority={!isPreview && index === 0}
          />
        ))}
      </div>
    </section>
  );
}
