"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
} from "lucide-react";

import { site } from "@/lib/content";
import { SectionHead } from "@/components/section-head";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/icons";

const channels = [
  {
    label: "LinkedIn",
    handle: `in/${site.linkedinHandle}`,
    href: site.linkedin,
    icon: LinkedinIcon,
  },
  {
    label: "GitHub",
    handle: `@${site.githubHandle}`,
    href: site.github,
    icon: GithubIcon,
  },
  {
    label: "X",
    handle: `@${site.xHandle}`,
    href: site.x,
    icon: TwitterIcon,
  },
  {
    label: "Resume",
    handle: "View on LinkedIn",
    href: site.resumeUrl,
    icon: FileText,
  },
];

export default function Contact() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Clipboard permission can be denied (embedded browsers, older
      // contexts). Fall back to a temporary selection instead of failing.
      const field = document.createElement("textarea");
      field.value = site.email;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.top = "-9999px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="contact-title"
        eyebrow="06 — Contact"
        title="Let's talk about software."
      >
        I&apos;m open to software engineering internships and full-time roles.
        If you&apos;re hiring, or want to compare notes on backend systems,
        email is the fastest way to reach me.
      </SectionHead>

      <Reveal>
        <div className="card-chai relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="pointer-events-none absolute -right-10 -bottom-12 size-48 text-brand opacity-[0.06]"
          >
            <polygon
              points="50,3 93,27 93,73 50,97 7,73 7,27"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <polygon
              points="50,18 79,35 79,65 50,82 21,65 21,35"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
          </svg>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
            <div>
              <span
                title={site.availability}
                className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-3 py-1 text-xs font-medium text-brand"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-brand"
                />
                Open to opportunities
              </span>

              <p className="mt-6 text-sm text-muted-foreground">Email</p>
              <a
                href={`mailto:${site.email}`}
                className="mt-1 inline-flex items-start gap-2 text-lg font-medium tracking-tight text-foreground transition-colors hover:text-brand sm:text-xl"
              >
                <Mail
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-muted-foreground"
                />
                <span className="break-all">{site.email}</span>
              </a>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${site.email}`}
                  className={buttonVariants({ variant: "solid", size: "lg" })}
                >
                  Send an email
                  <ArrowUpRight aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  {copied ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <Copy aria-hidden="true" />
                  )}
                  {copied ? "Copied" : "Copy email"}
                </button>
                <span role="status" aria-live="polite" className="sr-only">
                  {copied ? "Email address copied to the clipboard." : ""}
                </span>
              </div>

              <p className="mt-6 max-w-md text-xs leading-relaxed text-muted-foreground">
                No contact form: a direct email keeps the conversation in your
                inbox and out of a database.
              </p>
            </div>

            <div>
              <p className="eyebrow">Elsewhere</p>
              <div className="mt-2">
                {channels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 border-t border-white/10 py-3.5 first:border-t-0"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <channel.icon
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-foreground">
                          {channel.label}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {channel.handle}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
