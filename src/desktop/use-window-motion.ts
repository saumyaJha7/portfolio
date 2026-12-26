import { useLayoutEffect, useRef, type RefObject } from "react";
import type { AppId, Frame, Phase } from "./registry";
import { motion, smallScreen, type Transition } from "./motion";
import { fly } from "./genie";

export function useWindowMotion(
  panel: RefObject<HTMLElement | null>,
  { id, phase, maximized }: Frame,
  layer: number,
  settled: (id: AppId, phase: Phase) => void,
) {
  const running = useRef<Transition | null>(null);
  const bounce = useRef<Animation | null>(null);
  const before = useRef<DOMRect | null>(null);

  // A focus change can reorder layers without restarting the flight.
  useLayoutEffect(() => running.current?.setLayer?.(layer), [layer]);

  useLayoutEffect(() => () => {
    running.current?.dispose();
    running.current = null;
    bounce.current?.cancel();
  }, []);

  useLayoutEffect(() => {
    const el = panel.current!;
    const prior = running.current;
    if (phase === "open" || phase === "minimized") {
      before.current = null;
      prior?.dispose();
      running.current = null;
      return;
    }
    const dock = document.getElementById("dock-" + id);
    const media = matchMedia(motion.reduced);
    bounce.current?.cancel();
    let finished = false;
    const done = () => {
      if (finished || el.dataset.phase !== phase) return;
      finished = true;
      if (media.matches) bounce.current?.cancel();
      if (phase === "closing" || phase === "minimizing") {
        const focused = document.activeElement;
        if (el.dataset.active === "true" && (focused === document.body || el.contains(focused)))
          dock?.focus({ preventScroll: true });
      }
      settled(id, phase);
    };

    if (phase === "restoring" && prior?.reverse && !media.matches) {
      prior.reverse(done);
    } else {
      // Sample the on-screen frame before interrupting an opening, zoom or exit.
      const from = before.current ?? (prior && el.getBoundingClientRect());
      const opacity = prior ? getComputedStyle(el).opacity : "1";
      before.current = null;
      prior?.dispose();
      running.current = null;
      if (media.matches || !el.animate || !el.offsetWidth) {
        done();
        return;
      }

      const box = el.getBoundingClientRect();
      const map = (x: number, y: number, width: number, height: number) =>
        `translate(${x - box.x}px, ${y - box.y}px) scale(${width / box.width}, ${height / box.height})`;
      const live = { transform: "none", opacity: 1 };
      const current = from ? { transform: map(from.x, from.y, from.width, from.height), opacity } : live;
      const small = { transform: "translate(5%,5%) scale(.9)", opacity: 0 };
      const tween = (keys: Keyframe[], duration: number, easing = motion.easeOut): Transition => {
        const animation = el.animate(keys, { duration, easing, fill: "both" });
        animation.onfinish = done;
        // Retain the last frame until React has committed hidden/unmounted state.
        return {
          dispose() { animation.onfinish = null; animation.cancel(); },
          reverse: phase !== "minimizing" ? undefined : (callback) => {
            animation.onfinish = callback;
            animation.reverse();
          },
        };
      };

      switch (phase) {
        case "opening":
          if (!from && !matchMedia(smallScreen).matches) {
            bounce.current = dock?.querySelector(".dock-icon > *")?.animate(
              [{ translate: "0 0" }, { translate: "0 -12%", offset: .4 }, { translate: "0 0" }],
              { duration: motion.bounce, easing: "ease-in-out" },
            ) ?? null;
          }
          running.current = tween([from ? current : small, live], motion.open);
          break;
        case "closing":
          running.current = tween([current, {
            transform: "translate(3%,3%) scale(.94)", opacity: 0,
          }], motion.close, motion.closeEase);
          break;
        case "maximizing":
          running.current = tween([current, live], motion.maximize);
          break;
        case "minimizing":
        case "restoring": {
          const restore = phase === "restoring";
          const icon = dock?.querySelector(".dock-icon")?.getBoundingClientRect();
          const foot = icon?.width ? {
            transform: map(icon.x, icon.y, icon.width, icon.height), opacity: 0,
          } : small;
          const fallback = () => tween(restore ? [foot, live] : [current, foot], motion.fallback);
          running.current = icon?.width && !matchMedia(smallScreen).matches
            ? fly(el, box, icon, restore, done, fallback, from && !restore ? current : undefined)
            : fallback();
          break;
        }
      }
    }

    // Settle against the responsive layout instead of using stale screen coordinates.
    window.addEventListener("resize", done);
    media.addEventListener("change", done);
    return () => {
      finished = true;
      window.removeEventListener("resize", done);
      media.removeEventListener("change", done);
    };
  }, [id, phase, maximized, panel, settled]);

  return () => { before.current = panel.current!.getBoundingClientRect(); };
}
