import { useLayoutEffect, useRef } from "react";
import { motion, smallScreen } from "./motion";
import type { Frame } from "./registry";

export function useDock(frames: Frame[]) {
  const dock = useRef<HTMLElement>(null);
  const frozen = frames.some(w =>
    w.phase === "minimizing" || w.phase === "restoring" || w.phase === "closing"
  );
  const spring = useRef<{ freeze: (locked: boolean) => void } | null>(null);

  useLayoutEffect(() => {
    const bar = dock.current!;
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const compact = matchMedia(smallScreen);
    const items = Array.from(bar.querySelectorAll<HTMLElement>(".dock-icon"), icon => ({
      icon, button: icon.parentElement!, width: 0, center: 0, amount: 0, speed: 0, target: 0,
    }));
    let frame = 0, last = 0, radius = 0, barWidth = 1;
    let locked = false;
    let pointer: number | null = null;

    function tick(time: number) {
      frame = 0;
      if (locked) return;
      const dt = Math.max(0, Math.min((time - last) / 1000, 1 / 30));
      last = time;
      let moving = false;
      let extra = 0;
      for (const item of items) {
        const delta = item.target - item.amount;
        item.speed += (motion.stiffness * delta - motion.damping * item.speed) * dt;
        item.amount += item.speed * dt;
        if (Math.abs(delta) + Math.abs(item.speed) > 0.001) moving = true;
        else { item.amount = item.target; item.speed = 0; }
        extra += item.width * item.amount;
      }
      // Spread neighbours around the original center, leaving the nav layout fixed.
      bar.style.setProperty("--spread", String(1 + extra / barWidth));
      let offset = -extra / 2;
      for (const { button, width, icon, amount } of items) {
        const growth = width * amount;
        button.style.translate = extra ? `${offset + growth / 2}px 0` : "";
        icon.style.transform = amount ? `scale(${1 + amount})` : "";
        offset += growth;
      }
      if (moving) frame = requestAnimationFrame(tick);
    }
    function aim() {
      if (locked) return;
      for (const item of items) {
        const d = pointer === null ? 1 : Math.min(1, Math.abs(pointer - item.center) / radius);
        const weight = (1 + Math.cos(Math.PI * d)) / 2;
        item.target = weight * motion.strength * Math.min(1, radius / motion.radius / item.width);
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function measure() {
      const { left, width } = bar.getBoundingClientRect();
      barWidth = Math.max(1, width);
      radius = Math.max(1, items[0].icon.offsetHeight * motion.radius);
      for (const item of items) {
        item.width = Math.max(1, item.button.offsetWidth);
        item.center = left + item.button.offsetLeft + item.width / 2;
      }
      if (!enabled.matches || compact.matches) {
        pointer = null;
        bar.style.removeProperty("--spread");
        for (const item of items) {
          item.amount = item.speed = item.target = 0;
          item.button.style.translate = item.icon.style.transform = "";
        }
      } else aim();
    }
    function move(e: PointerEvent) {
      if (!enabled.matches || compact.matches || e.pointerType === "touch") return;
      pointer = e.clientX;
      aim();
    }
    function leave() {
      pointer = null;
      aim();
    }
    spring.current = {
      freeze(value) {
        locked = value;
        if (locked) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else aim();
      },
    };
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    window.addEventListener("resize", measure);
    enabled.addEventListener("change", measure);
    compact.addEventListener("change", measure);
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerleave", leave);
    bar.addEventListener("pointercancel", leave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      enabled.removeEventListener("change", measure);
      compact.removeEventListener("change", measure);
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerleave", leave);
      bar.removeEventListener("pointercancel", leave);
      spring.current = null;
    };
  }, []);

  useLayoutEffect(() => spring.current?.freeze(frozen), [frozen]);
  return dock;
}
