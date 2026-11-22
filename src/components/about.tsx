"use client";

import { ArrowUpRight } from "lucide-react";

import { SectionHead } from "@/components/section-head";
import { Reveal } from "@/components/reveal";
import { Highlight } from "@/components/ui/highlight";

const principles = [
  {
    title: "Keep trust boundaries explicit",
    detail:
      "Secrets and privileged reads stay on the server. The client gets what it needs and nothing more.",
  },
  {
    title: "Model ownership in the data layer",
    detail:
      "Authorization belongs in the schema and the query, not only in the interface.",
  },
  {
    title: "Prefer observable, reversible systems",
    detail:
      "Health checks, clear errors and boring deployment paths make production easier to reason about.",
  },
];

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="about-title"
        eyebrow="05 — About"
        title="Backend-first, product-minded."
      >
        I care about the parts of a product that are easy to ignore{" "}
        <Highlight>until they break</Highlight>.
      </SectionHead>

      <Reveal>
        <div className="card-chai p-6 sm:p-8 lg:p-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
            <div className="space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                I&apos;m a software engineer who likes the layer where product
                behavior meets systems design: APIs, data models, auth
                boundaries and the operational details that decide whether
                something holds up.
              </p>
              <p>
                Most of my work starts with a backend and a data model, then
                grows into a web or mobile client. That has meant a server-side
                code judge, a PDF-grounded study assistant, a voice-driven
                calendar agent and a payment-enabled legal platform.
              </p>
              <p>
                I&apos;m currently going deeper into distributed systems, cloud
                infrastructure and production operations. I&apos;m open to
                software engineering internships and full-time roles.
              </p>
            </div>

            <div className="space-y-5">
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-5">
                <p className="eyebrow">How I work</p>
                <ul className="mt-4 space-y-4">
                  {principles.map((principle) => (
                    <li key={principle.title}>
                      <p className="text-sm font-medium text-foreground">
                        {principle.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {principle.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-5">
                <p className="eyebrow">Currently</p>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <li>Information Technology undergraduate.</li>
                  <li>
                    Going deeper into distributed systems, cloud infrastructure
                    and production operations.
                  </li>
                  <li>
                    Open to software engineering internships and full-time
                    roles.
                  </li>
                </ul>
                <a
                  href="#contact"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-colors hover:text-brand/80"
                >
                  Get in touch
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
