import Desktop from "@/desktop/desktop";
import { pageMetadata } from "@/lib/metadata";
import { profile } from "@/lib/profile";

export const metadata = pageMetadata("About Me", profile.intro, "/about");

export default function AboutPage() {
  return <Desktop initial="about" />;
}
