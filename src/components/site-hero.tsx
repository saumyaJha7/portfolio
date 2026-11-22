"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  FileText,
  Mail,
} from "lucide-react";

import { site } from "@/lib/content";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Highlight } from "@/components/ui/highlight";
import { LayoutTextFlip } from "@/components/ui/layout-text-flip";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/icons";

const focusAreas = [
  "reliable backends",
  "full-stack products",
  "mobile apps",
  "cloud infrastructure",
  "AI-powered tools",
];

const coreStack = [
  "TypeScript",
  "Node.js",
  "React",
  "Next.js",
  "React Native",
  "PostgreSQL",
  "Supabase",
  "AWS",
];

const socials = [
  { label: "GitHub", href: site.github, icon: GithubIcon },
  { label: "LinkedIn", href: site.linkedin, icon: LinkedinIcon },
  { label: "X", href: site.x, icon: TwitterIcon },
  { label: "Email", href: `mailto:${site.email}`, icon: Mail },
];

export default function SiteHero() {
  const still = useReducedMotion();

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative flex items-center py-14 sm:py-20 lg:min-h-[calc(100svh-6rem)]"
    >
      <div className="grid w-full gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
        <motion.div
          initial={still ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08 } },
          }}
        >
          <motion.div variants={fadeUp}>
            <span
              title={site.availability}
              className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-3 py-1 text-xs font-medium text-brand"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full rounded-full bg-brand/60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
              </span>
              Open to opportunities
            </span>
          </motion.div>

          <motion.p variants={fadeUp} className="eyebrow mt-6">
            Software engineer · Backend &amp; systems
          </motion.p>

          <motion.h1
            variants={fadeUp}
            id="hero-title"
            className="mt-4 max-w-3xl text-balance text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.55rem] xl:text-6xl"
          >
            Building software products. Engineering the{" "}
            <Highlight>systems</Highlight> behind them.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            I&apos;m Saumya Jha. I work across backend systems, full-stack
            products, mobile apps, cloud infrastructure and AI-powered tools.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2"
          >
            <span className="text-sm text-muted-foreground">
              Currently focused on
            </span>
            <LayoutTextFlip words={focusAreas} />
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#projects"
              className={buttonVariants({ variant: "solid", size: "lg" })}
            >
              View projects
              <ArrowDown aria-hidden="true" />
            </a>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <FileText aria-hidden="true" />
              Resume
            </a>
            <a
              href="#contact"
              className={buttonVariants({ variant: "ghost", size: "lg" })}
            >
              Contact
              <ArrowUpRight aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
          >
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                {...(social.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <social.icon className="size-4" aria-hidden="true" />
                {social.label}
              </a>
            ))}
          </motion.div>
        </motion.div>

        <motion.aside
          initial={still ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="card-chai relative overflow-hidden p-6 sm:p-7">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              className="pointer-events-none absolute -top-8 -right-8 size-36 text-brand opacity-[0.09]"
            >
              <polygon
                points="50,3 93,27 93,73 50,97 7,73 7,27"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <polygon
                points="50,18 79,35 79,65 50,82 21,65 21,35"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
            </svg>

            <p className="eyebrow">Now</p>
            <ul className="mt-4 space-y-4">
              <li>
                <p className="text-sm font-medium text-foreground">
                  Development Lead
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  AWS Student Builder Group · Feb 2026 – Present
                </p>
              </li>
            </ul>

            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="eyebrow">Previously</p>
              <p className="mt-2 text-sm font-medium text-foreground">
                Founding Engineer
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                CampusCrafters · Mar 2026 – Sept 2026
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="eyebrow">Core stack</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {coreStack.map((item) => (
                  <span key={item} className={cn("chip")}>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="eyebrow">Focus</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Backend engineering, system design and cloud infrastructure,
                with product work across web and mobile.
              </p>
            </div>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};
