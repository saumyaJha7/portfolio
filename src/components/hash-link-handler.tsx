"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

/** The sections use `scroll-mt-24` (96px), which clears the sticky header. */
const SECTION_OFFSET = 96;

function scrollToSection(id: string, behavior: ScrollBehavior) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior, block: "start" });
}

/**
 * Section links are root-relative (`/#projects`) so they work from /projects
 * and /blog. Next's client navigation applies the hash but its scroll
 * restoration can reset the page to the top, so those clicks are handled here:
 * navigate without Next's scroll, then scroll once the target page has rendered.
 *
 * Fragment-only links (`#main`, the skip link) are left to the browser.
 */
export function HashLinkHandler() {
  const pathname = usePathname();
  const router = useRouter();
  const pending = React.useRef<string | null>(null);

  // Cross-page navigation: scroll once the destination has rendered.
  React.useEffect(() => {
    const id = pending.current;
    if (!id) return;
    pending.current = null;

    let frame = 0;
    const timer = window.setTimeout(() => {
      scrollToSection(id, "instant");
      // A second pass covers layout that settles a frame later.
      frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target && Math.abs(target.getBoundingClientRect().top - SECTION_OFFSET) > 8) {
          scrollToSection(id, "instant");
        }
      });
    }, 0);

    return () => {
      window.clearTimeout(timer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // A direct load such as /#contact: Next's restoration can reset this too.
  React.useEffect(() => {
    const { hash } = window.location;
    if (!hash) return;

    const id = decodeURIComponent(hash.slice(1));
    const timers = [0, 180, 420].map((ms) =>
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target && Math.abs(target.getBoundingClientRect().top - SECTION_OFFSET) > 8) {
          scrollToSection(id, "instant");
        }
      }, ms),
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // A hash change without a reload: back/forward, or a hand-edited URL.
  React.useEffect(() => {
    const onHashChange = () => {
      const { hash } = window.location;
      if (!hash) return;
      scrollToSection(decodeURIComponent(hash.slice(1)), "smooth");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a");
      const href = anchor?.getAttribute("href");
      if (!anchor || !href || !href.startsWith("/#")) return;

      const id = decodeURIComponent(href.slice(2));
      if (!id) return;

      event.preventDefault();

      // Same page: keep the smooth scroll, just update the hash.
      if (window.location.pathname === "/") {
        window.history.pushState(null, "", href);
        scrollToSection(id, "smooth");
        return;
      }

      pending.current = id;
      router.push(href, { scroll: false });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  return null;
}
