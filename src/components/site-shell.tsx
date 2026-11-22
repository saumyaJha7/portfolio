import Link from "next/link";
import { FileText } from "lucide-react";

import { footerSections, navLinks, site } from "@/lib/content";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Backdrop } from "@/components/backdrop";
import { FooterBottom } from "@/components/footer-bottom";
import { HashLinkHandler } from "@/components/hash-link-handler";
import { buttonVariants } from "@/components/ui/button";

function SiteLogo() {
  return (
    <Link href="/" aria-label="Saumya Jha home" className="inline-flex items-center gap-3">
      <span className="font-heading text-xl font-medium tracking-tight text-foreground">
        Saumya Jha
      </span>
    </Link>
  );
}

function ResumeAction() {
  return (
    <a
      href={site.resumeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonVariants({
        variant: "outline",
        size: "sm",
        className: "w-full justify-center lg:w-auto",
      })}
    >
      <FileText aria-hidden="true" />
      Resume
    </a>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-full flex-col overflow-x-clip">
      <Backdrop />
      <HashLinkHandler />
      <a
        href="#main"
        className="skip-link z-[60] rounded-md bg-background text-sm font-medium text-foreground"
      >
        Skip to content
      </a>
      <Navbar
        logo={<SiteLogo />}
        layout="inline"
        groups={navLinks}
        actions={<ResumeAction />}
      />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 scroll-mt-20 flex-col p-6 outline-none sm:p-12"
      >
        {children}
      </main>
      <FooterBottom />
      <Footer
        logo={<SiteLogo />}
        tagline="Software engineer building backend systems and the products around them."
        owner={site.name}
        sections={footerSections}
      />
    </div>
  );
}
