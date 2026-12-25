import Desktop from "@/desktop/desktop";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Writings",
  "Read Saumya Jha’s articles about WhatsApp and React internals.",
  "/blog",
);

export default function BlogPage() {
  return <Desktop initial="writings" />;
}
