"use client";

import { ArrowUpRight } from "lucide-react";

import { experiences } from "@/lib/content";
import { SectionHead } from "@/components/section-head";
import { Reveal } from "@/components/reveal";
import { Highlight } from "@/components/ui/highlight";
import { buttonVariants } from "@/components/ui/button";

export default function Experiences() {
  return (
    <section
      id="experiences"
      aria-labelledby="experiences-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="experiences-title"
        eyebrow="02 — Experience"
        title="Roles and leadership"
      >
        Teams where I focus on <Highlight>ownership and mentoring</Highlight> as
        much as shipping.
      </SectionHead>

      <ol className="relative mt-8 space-y-6 border-l border-white/10 pl-6 sm:pl-8">
        {experiences.map((item, index) => (
          <Reveal
            as="li"
            key={item.role}
            delay={index * 0.05}
            className="relative"
          >
            <span
              aria-hidden="true"
              className="absolute top-6 -left-[calc(1.5rem+5px)] size-2.5 rounded-full border border-brand/50 bg-background sm:-left-[calc(2rem+5px)]"
            />
            <div className="card-chai p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-montserrat text-lg font-semibold tracking-tight">
                  {item.role}
                </h3>
                <p className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
                  {item.period}
                </p>
              </div>
              <p className="mt-1 text-sm font-medium text-brand">
                {item.organization}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {item.focus.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      {link.label}
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
