"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * A small rotating focus line. The words are stacked and the column slides,
 * so the chip is never empty during a swap. It stops completely for reduced
 * motion, and the full list is available to screen readers.
 */
export function LayoutTextFlip({
  text,
  words,
  duration = 3200,
  className,
}: {
  text?: string;
  words: string[];
  duration?: number;
  className?: string;
}) {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (still || words.length < 2) return;
    const id = window.setInterval(
      () => setIndex((current) => (current + 1) % words.length),
      duration,
    );
    return () => window.clearInterval(id);
  }, [duration, still, words.length]);

  return (
    <span className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      {text ? <span className="text-sm text-muted-foreground">{text}</span> : null}
      <span className="sr-only">Focus areas: {words.join(", ")}.</span>
      <span
        aria-hidden="true"
        className="relative inline-flex h-8 items-start overflow-hidden rounded-md border border-brand/25 bg-brand/[0.07] px-2.5 text-sm font-medium text-brand"
      >
        <motion.span
          animate={{ y: still ? 0 : `-${index * 2}rem` }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col"
        >
          {words.map((item) => (
            <span
              key={item}
              className="flex h-8 shrink-0 items-center whitespace-nowrap"
            >
              {item}
            </span>
          ))}
        </motion.span>
      </span>
    </span>
  );
}
