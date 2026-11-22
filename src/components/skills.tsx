"use client";

import {
  Brain,
  Cloud,
  Database,
  Monitor,
  Server,
  Smartphone,
} from "lucide-react";

import {
  engineeringConcepts,
  skillGroups,
  type SkillGroup,
} from "@/lib/content";
import { SectionHead } from "@/components/section-head";
import { Reveal } from "@/components/reveal";
import { Highlight } from "@/components/ui/highlight";

const icons: Record<SkillGroup["key"], typeof Server> = {
  backend: Server,
  frontend: Monitor,
  mobile: Smartphone,
  data: Database,
  cloud: Cloud,
  ai: Brain,
};

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="skills-title"
        eyebrow="03 — Expertise"
        title="Technical expertise"
      >
        A working stack, grouped by the problems it solves. The projects show
        where each piece is <Highlight>actually used</Highlight>.
      </SectionHead>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {skillGroups.map((group, index) => {
          const Icon = icons[group.key];
          return (
            <Reveal key={group.key} delay={index * 0.04} className="h-full">
              <div className="card-chai flex h-full flex-col p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-brand">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <h3 className="font-montserrat text-base font-semibold tracking-tight">
                    {group.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {group.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
                {group.evidence ? (
                  <p className="mt-auto pt-4 text-[11px] leading-relaxed text-muted-foreground/80">
                    <span className="font-medium text-brand">Used in</span>{" "}
                    {group.evidence}
                  </p>
                ) : null}
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-6">
        <div className="card-chai p-6 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-montserrat text-base font-semibold tracking-tight">
              Engineering concepts
            </h3>
            <span className="text-xs text-muted-foreground">
              How I approach the work
            </span>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {engineeringConcepts.map((concept) => (
              <div
                key={concept.title}
                className="border-l border-brand/30 pl-3.5"
              >
                <p className="text-sm font-medium text-foreground">
                  {concept.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
