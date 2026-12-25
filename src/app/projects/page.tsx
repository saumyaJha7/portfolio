import Desktop from "@/desktop/desktop";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Projects",
  "Explore Saumya Jha’s mobile, AI, web and backend projects.",
  "/projects",
);

export default function ProjectsPage() {
  return <Desktop initial="work" />;
}
