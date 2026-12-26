import { useEffect, useRef } from "react";
import { smallScreen } from "./motion";

// The wallpaper's SVG blur filters can otherwise run on every repaint behind
// a translucent window. Keep the CSS version for first paint and compact screens.
export function Wallpaper() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const desktop = canvas.parentElement!;
    const compact = matchMedia(smallScreen);
    const artwork = new Image();
    let timer: number | undefined;
    let loaded = false;

    function paint() {
      if (!loaded || compact.matches) return;
      const { clientWidth: width, clientHeight: height } = desktop;
      if (!width || !height) return;
      const scale = Math.min(devicePixelRatio, Math.sqrt(4_000_000 / (width * height)));
      const w = Math.round(width * scale), h = Math.round(height * scale);
      if (canvas.width === w && canvas.height === h && canvas.hasAttribute("data-ready")) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(artwork, 0, 0, w, h);
      canvas.setAttribute("data-ready", "");
    }

    function resize() {
      clearTimeout(timer);
      if (compact.matches) {
        canvas.removeAttribute("data-ready");
        canvas.width = canvas.height = 0;
      } else if (loaded) {
        // Stretch the existing bitmap while resizing, rasterize once at rest.
        timer = window.setTimeout(paint, 120);
      }
    }

    artwork.onload = () => {
      loaded = true;
      paint();
    };
    artwork.src = "/pacific.svg";
    window.addEventListener("resize", resize);
    return () => {
      artwork.onload = null;
      clearTimeout(timer);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas className="wallpaper" aria-hidden="true" ref={ref} />;
}
