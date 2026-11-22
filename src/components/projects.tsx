"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

import {
  archiveProjects,
  featuredProjects,
  type Project,
  type ProjectVisual,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { SectionHead } from "@/components/section-head";
import { Reveal } from "@/components/reveal";
import { Highlight } from "@/components/ui/highlight";
import { buttonVariants } from "@/components/ui/button";
import { GithubIcon } from "@/components/icons";

export default function Projects({ showAction = true }: { showAction?: boolean }) {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <SectionHead
        id="projects-title"
        eyebrow="01 — Selected work"
        title="Selected projects"
        action={showAction ? { label: "All projects", href: "/projects" } : undefined}
      >
        Backend systems, mobile clients and the product details that connect
        them. Expand any project for the <Highlight>engineering behind it</Highlight>.
      </SectionHead>

      <div className="space-y-6">
        {featuredProjects.map((project, index) => (
          <Reveal key={project.slug} delay={index * 0.04}>
            <ProjectCard project={project} index={index} />
          </Reveal>
        ))}
      </div>

      <ArchiveProjects />
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelId = useId();
  const buttonId = useId();

  return (
    <article
      aria-labelledby={titleId}
      className="card-chai overflow-hidden"
    >
      <div className="grid lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        <ProjectVisualPanel visual={project.visual} />

        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Project {String(index + 1).padStart(2, "0")}</p>
              <h3
                id={titleId}
                className="mt-2 font-montserrat text-2xl font-semibold tracking-tight"
              >
                {project.title}
              </h3>
            </div>
            <StatusPill status={project.status} />
          </div>

          <p className="mt-4 text-base font-medium text-foreground/90">
            {project.tagline}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            <div className="flex flex-wrap gap-2">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: link.kind === "live" ? "soft" : "outline",
                    size: "sm",
                  })}
                >
                  {link.kind === "live" ? (
                    <ExternalLink aria-hidden="true" />
                  ) : (
                    <GithubIcon className="size-3.5" />
                  )}
                  {link.label}
                </a>
              ))}
            </div>

            <button
              id={buttonId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-brand transition-colors hover:text-brand/80 focus-visible:ring-[3px] focus-visible:ring-brand/60"
            >
              {open ? "Hide engineering" : "Explore engineering"}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 transition-transform duration-200 motion-reduce:transition-none",
                  open && "rotate-180",
                )}
              />
            </button>
          </div>
        </div>
      </div>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <ProjectDetails project={project} />
        </div>
      </div>
    </article>
  );
}

function StatusPill({ status }: { status: Project["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        status === "Live"
          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
          : "border-brand/25 bg-brand/[0.07] text-brand",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function ProjectVisualPanel({ visual }: { visual: ProjectVisual }) {
  if (visual.kind === "phone") {
    return (
      <div className="relative flex h-full min-h-[280px] items-center justify-center overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_50%_20%,rgba(245,158,11,0.14),transparent_62%)] p-6 lg:border-r lg:border-b-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative flex items-end gap-3">
          {visual.screens.map((screen, index) => (
            <div
              key={screen.src}
              className={cn(
                "relative aspect-[9/19] overflow-hidden rounded-[1.35rem] border border-white/15 bg-neutral-950 shadow-2xl",
                index === 0
                  ? "w-28 sm:w-32"
                  : "hidden w-24 opacity-80 sm:block",
              )}
            >
              <Image
                src={screen.src}
                alt={screen.alt}
                fill
                sizes="(max-width: 640px) 40vw, 160px"
                className="object-cover object-top"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/10 ring-inset"
              />
            </div>
          ))}
        </div>
        <span className="absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground/70 uppercase">
          App screens
        </span>
      </div>
    );
  }

  if (visual.kind === "browser") {
    return (
      <div className="relative flex h-full min-h-[280px] items-center overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.12),transparent_62%)] p-5 sm:p-7 lg:border-r lg:border-b-0">
        <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-neutral-950 shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-white/15" />
            <span aria-hidden="true" className="size-2 rounded-full bg-white/15" />
            <span aria-hidden="true" className="size-2 rounded-full bg-white/15" />
            <span className="ml-2 truncate font-mono text-[10px] text-muted-foreground">
              {visual.url}
            </span>
          </div>
          <div className="relative aspect-[16/10]">
            <Image
              src={visual.src}
              alt={visual.alt}
              fill
              sizes="(max-width: 1024px) 90vw, 480px"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-[280px] flex-col justify-center overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_50%_10%,rgba(245,158,11,0.12),transparent_62%)] p-6 lg:border-r lg:border-b-0">
      <p className="eyebrow mb-4">{visual.title}</p>
      <div>
        {visual.nodes.map((node, index) => (
          <div key={node.label}>
            <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
              <p className="text-xs font-medium text-foreground">{node.label}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {node.detail}
              </p>
            </div>
            {index < visual.nodes.length - 1 ? (
              <div aria-hidden="true" className="ml-4 h-3 w-px bg-brand/30" />
            ) : null}
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        {visual.note}
      </p>
    </div>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  return (
    <div className="border-t border-white/10 bg-black/20 p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-10">
        <section aria-labelledby={`${project.slug}-overview`}>
          <h4 id={`${project.slug}-overview`} className="eyebrow">
            Overview
          </h4>
          <dl className="mt-3 space-y-3">
            {[
              ["Problem", project.overview.problem],
              ["Who it is for", project.overview.users],
              ["What it does", project.overview.product],
            ].map(([label, text]) => (
              <div key={label}>
                <dt className="text-xs font-medium text-foreground">{label}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby={`${project.slug}-features`}>
          <h4 id={`${project.slug}-features`} className="eyebrow">
            What I built
          </h4>
          <ul className="mt-3 space-y-2.5">
            {project.features.map((feature) => (
              <li key={feature} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                <Check
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-2" aria-labelledby={`${project.slug}-engineering`}>
          <h4 id={`${project.slug}-engineering`} className="eyebrow">
            Engineering
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {project.engineering.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-white/10 bg-white/[0.02] p-4"
              >
                <p className="text-xs font-semibold text-brand">{item.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${project.slug}-challenges`}>
          <h4 id={`${project.slug}-challenges`} className="eyebrow">
            Challenges &amp; tradeoffs
          </h4>
          <ul className="mt-3 space-y-4">
            {project.challenges.map((challenge) => (
              <li key={challenge.title}>
                <p className="text-sm font-medium text-foreground">
                  {challenge.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {challenge.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby={`${project.slug}-stack`}>
          <h4 id={`${project.slug}-stack`} className="eyebrow">
            Stack
          </h4>
          <dl className="mt-3 space-y-3">
            {project.stack.map((group) => (
              <div key={group.label}>
                <dt className="text-xs font-medium text-foreground">
                  {group.label}
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          {project.note ? (
            <p className="mt-4 rounded-lg border border-brand/20 bg-brand/[0.05] p-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-medium text-brand">{project.note.label}: </span>
              {project.note.text}
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function ArchiveProjects() {
  return (
    <div className="mt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-foreground">Earlier projects</h3>
        <span className="text-xs text-muted-foreground">Archive</span>
      </div>
      <ul className="mt-3">
        {archiveProjects.map((project) => (
          <li key={project.title} className="border-t border-white/10">
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid gap-1.5 py-4 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
            >
              <span className="text-sm font-medium text-foreground transition-colors group-hover:text-brand">
                {project.title}
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
                <GithubIcon className="size-3.5" />
                Code
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
