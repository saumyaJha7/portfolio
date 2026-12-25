import type { MetadataRoute } from "next";
import { featuredProjects, site } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/projects",
    "/blog",
    "/about",
    "/resume",
    ...featuredProjects.map((p) => "/projects/" + p.slug),
  ].map((path) => ({ url: site.url + path, changeFrequency: "monthly", priority: path ? 0.8 : 1 }));
}
