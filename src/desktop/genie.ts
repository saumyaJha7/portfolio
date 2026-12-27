import { funnel, motion, strips, type Transition } from "./motion";

// Serialize a single detached copy. The SVG is decoded as an image, never
// attached as a second UI. Use the page's media matches, not the SVG viewport.
function styles(rules: CSSRuleList): string {
  let css = "";
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSMediaRule) {
      if (matchMedia(rule.conditionText).matches) css += styles(rule.cssRules);
    } else if (!(rule instanceof CSSFontFaceRule) && !/url\(|@import/i.test(rule.cssText)) {
      css += rule.cssText;
    }
  }
  return css;
}

function snapshot(panel: HTMLElement, box: DOMRect) {
  const doc = document.implementation.createHTMLDocument();
  const copy = doc.importNode(panel, true);
  const elements = panel.querySelectorAll<HTMLElement>("*");
  const clones = copy.querySelectorAll<HTMLElement>("*");
  // WebKit can finish decoding the SVG before its nested images. Composite
  // already-loaded, same-origin pictures directly into the source bitmap.
  const pictures: { node: HTMLImageElement; rect: DOMRect; clip: DOMRect }[] = [];
  elements.forEach((node, index) => {
    const clone = clones[index];
    if (node instanceof HTMLInputElement) clone.setAttribute("value", node.value);
    if (node instanceof HTMLImageElement) {
      const src = node.currentSrc || node.src;
      const rect = node.getBoundingClientRect();
      const clip = node.closest(".files, .sidebar, .app-body")?.getBoundingClientRect() ?? box;
      if (rect.width && rect.bottom > clip.top && rect.top < clip.bottom) {
        if (new URL(src).origin !== location.origin || !node.naturalWidth) throw Error("Unavailable image");
        pictures.push({ node, rect, clip });
      }
      clone.style.width = rect.width + "px";
      clone.style.height = rect.height + "px";
      clone.style.visibility = "hidden";
      clone.removeAttribute("srcset");
      clone.removeAttribute("src");
    }
    if (node.scrollTop || node.scrollLeft) {
      clone.style.overflow = "hidden";
      for (const child of Array.from(clone.children)) {
        if (child instanceof HTMLElement)
          child.style.translate = `${-node.scrollLeft}px ${-node.scrollTop}px`;
      }
    }
  });
  Object.assign(copy.style, {
    inset: "0", width: "100%", height: "100%", transform: "none", opacity: "1",
    visibility: "visible", boxShadow: "none", display: "flex",
  });
  const sheet = doc.createElement("style");
  sheet.textContent = Array.from(document.styleSheets)
    .filter(s => !s.href || new URL(s.href).origin === location.origin)
    .map(s => styles(s.cssRules)).join("") +
    ":root{background:transparent!important}*{animation:none!important;transition:none!important}";
  copy.prepend(sheet);
  const html = new XMLSerializer().serializeToString(copy);
  // The detached SVG has its own :root and cannot inherit the desktop theme.
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" data-theme="${theme}" width="${box.width}" height="${box.height}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return {
    image,
    paint(ctx: CanvasRenderingContext2D) {
      ctx.scale(ctx.canvas.width / box.width, ctx.canvas.height / box.height);
      ctx.drawImage(image, 0, 0, box.width, box.height);
      for (const { node, rect, clip } of pictures) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clip.x - box.x, clip.y - box.y, clip.width, clip.height);
        ctx.clip();
        ctx.drawImage(node, rect.x - box.x, rect.y - box.y, rect.width, rect.height);
        ctx.restore();
      }
    },
  };
}

export function fly(
  panel: HTMLElement, box: DOMRect, icon: DOMRect, restore: boolean,
  done: () => void, fallback: () => Transition, interrupted?: Keyframe,
): Transition {
  if (panel.querySelector("iframe,video,canvas,object,embed") || !window.SVGForeignObjectElement)
    return fallback();

  const x = icon.x + icon.width / 2 - box.x;
  const y = icon.y + icon.height / 2 - box.y;
  const neck = Math.min(icon.width, icon.height) * 0.68;
  const left = Math.min(0, x - neck / 2);
  const width = Math.max(box.width, x + neck / 2) - left;
  const height = Math.max(box.height, y);
  if (y <= 0 || !box.width || !box.height) return fallback();

  const canvas = document.createElement("canvas");
  const source = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const texture = source.getContext("2d");
  if (!ctx || !texture) return fallback();
  const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1800000 / (width * height)));
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  source.width = Math.ceil(box.width * scale);
  source.height = Math.ceil(box.height * scale);
  canvas.ariaHidden = "true";
  canvas.className = "genie";
  Object.assign(canvas.style, {
    left: box.x + left + "px", top: box.y + "px", width: width + "px", height: height + "px",
    zIndex: panel.style.zIndex,
  });

  let capture: ReturnType<typeof snapshot>;
  try {
    capture = snapshot(panel, box);
  } catch {
    return fallback();
  }
  let disposed = false;
  const { image, paint } = capture;
  let frame = 0;
  let progress = restore ? 1 : 0;
  let previous = 0;
  let finish = done;
  let alternative: Transition | undefined;
  if (restore) panel.style.visibility = "hidden";
  // If yellow interrupted launch or zoom, finish its transform on both
  // surfaces. The snapshot uses normal layout, independent of that transform.
  const settle: Animation[] = [];
  if (interrupted) {
    canvas.style.transformOrigin = `${-left}px 0`;
    const keys = [interrupted, { transform: "none", opacity: 1 }];
    const timing = { duration: motion.genie * .32, easing: motion.easeOut };
    settle.push(panel.animate(keys, timing), canvas.animate(keys, timing));
  }

  function draw() {
    const shape = funnel(progress, box.width, box.height, x, y, neck);
    const top = Math.round(shape.top * scale);
    const rows = Math.round(shape.bottom * scale) - top;
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    if (shape.opacity < 1 || canvas.style.opacity)
      canvas.style.opacity = shape.opacity === 1 ? "" : String(shape.opacity);
    strips(shape, rows, scale, (i, count, edge, span) => {
      ctx!.drawImage(source, 0, i * source.height / rows, source.width, count * source.height / rows,
        (edge - left) * scale, top + i, span * scale, count);
    });
  }

  function tick(now: number) {
    const step = Math.max(0, now - previous) / motion.genie;
    previous = now;
    progress = Math.max(0, Math.min(1, progress + (restore ? -step : step)));
    draw();
    if (restore ? progress === 0 : progress === 1) {
      frame = 0;
      finish();
    } else frame = requestAnimationFrame(tick);
  }

  function dispose() {
    disposed = true;
    clearTimeout(watchdog);
    cancelAnimationFrame(frame);
    for (const animation of settle) animation.cancel();
    alternative?.dispose();
    canvas.remove();
    panel.style.visibility = "";
    source.width = canvas.width = 0;
    image.removeAttribute("src");
  }

  const transition: Transition = {
    dispose,
    setLayer(index) { canvas.style.zIndex = String(index + 1); },
    reverse(callback) {
      restore = true;
      finish = callback;
      if (canvas.isConnected && !frame) frame = requestAnimationFrame(tick);
    },
  };
  function useFallback() {
    if (disposed) return;
    dispose();
    if (restore && !progress) finish();
    else {
      alternative = fallback();
      transition.reverse = alternative.reverse;
    }
  }

  // Bound only image decoding. Animation completion always comes from its last frame.
  const watchdog = window.setTimeout(useFallback, 140);
  image.decode().then(() => {
    if (disposed) return;
    clearTimeout(watchdog);
    paint(texture);
    // Start the clock after rasterization so a slow decode cannot skip the pinch.
    previous = performance.now();
    frame = requestAnimationFrame(now => {
      panel.after(canvas);
      if (settle.length) settle[1].currentTime = settle[0].currentTime;
      panel.style.visibility = "hidden";
      tick(now);
    });
  }).catch(useFallback);
  return transition;
}
