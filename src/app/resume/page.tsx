import Desktop from "@/desktop/desktop";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Resume",
  "View and download Saumya Jha’s software engineering resume.",
  "/resume",
);

export default function ResumePage() {
  return <Desktop initial="resume" />;
}
