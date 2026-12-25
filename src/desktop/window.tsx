import {
  Component,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type Dispatch,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import { apps, fit, type Frame, type Rect, type windows } from "./registry";

class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p className="app-message" role="alert">
        Couldn’t open this app. Close it and try again, or reload the page.
      </p>
    ) : (
      this.props.children
    );
  }
}

type Props = {
  frame: Frame;
  active: boolean;
  layer: number;
  dispatch: Dispatch<Parameters<typeof windows>[1]>;
  close: () => void;
  children: ReactNode;
};

type Gesture = { start: Rect; x: number; y: number; resize: boolean; pointer: number };

export function WindowFrame({ frame, active, layer, dispatch, close, children }: Props) {
  const { id, maximized, minimized, rect } = frame;
  const app = apps[id];
  const panel = useRef<HTMLElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const exit = useRef<Animation | null>(null);

  // Release the filled animation only after React hides or removes the panel.
  // A minimized window reuses this same element when restored.
  useLayoutEffect(() => {
    return () => {
      if (!exit.current) return;
      exit.current.onfinish = null;
      exit.current.cancel();
      exit.current = null;
    };
  }, [minimized]);

  useEffect(() => {
    const el = panel.current;
    if (!active || !el || el.contains(document.activeElement)) return;
    const target = matchMedia("(pointer:fine)").matches && el.querySelector<HTMLElement>("[data-focus]");
    (target || el).focus({ preventScroll: true });
  }, [active]);

  function start(e: PointerEvent<HTMLElement>, resize: boolean) {
    const el = panel.current;
    if (
      !el ||
      e.button !== 0 ||
      !e.isPrimary ||
      maximized ||
      (e.target as Element).closest("button,a,input,textarea,select") ||
      matchMedia("(max-width: 700px), (max-height: 500px)").matches
    )
      return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = {
      x: e.clientX,
      y: e.clientY,
      resize,
      pointer: e.pointerId,
      start: { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight },
    };
  }

  function move(e: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    const parent = panel.current?.offsetParent;
    if (!g || g.pointer !== e.pointerId || !parent) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    const r = g.start;
    const w = parent.clientWidth,
      h = parent.clientHeight;
    const next = g.resize
      ? {
          ...r,
          width: Math.min(w - r.x, Math.max(app.min, r.width + dx)),
          height: Math.min(h - r.y, Math.max(270, r.height + dy)),
        }
      : { ...r, x: r.x + dx, y: r.y + dy };
    dispatch({ type: "move", id, rect: fit(next, w, h) });
  }

  function finish(action: "minimize" | "close") {
    if (exit.current) return;
    const done = () => {
      if (action === "close") close();
      else dispatch({ type: "minimize", id });
      document.getElementById("dock-" + id)?.focus({ preventScroll: true });
    };
    const el = panel.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const { opacity, transform } = getComputedStyle(el);
    const animation = el.animate(
      [
        { opacity, transform },
        { opacity: 0, transform: action === "minimize" ? "translateY(80px) scale(.75)" : "scale(.96)" },
      ],
      { duration: 130, easing: "ease-in", fill: "forwards" },
    );
    exit.current = animation;
    animation.onfinish = done;
  }

  const toggle = () => dispatch({ type: "maximize", id });
  const focus = () => {
    if (!active) dispatch({ type: "open", id });
  };
  const expand = (maximized ? "Restore " : "Maximize ") + app.title;
  const style = {
    "--w": app.width + "px",
    "--h": app.height + "px",
    zIndex: layer + 1,
    ...(rect && !maximized && { left: rect.x, top: rect.y, width: rect.width, height: rect.height }),
  } as CSSProperties;

  return (
    <section
      role="dialog"
      aria-label={app.title}
      tabIndex={-1}
      ref={panel}
      data-app={id}
      data-active={active}
      data-max={!!maximized}
      hidden={minimized}
      className="window"
      style={style}
      onPointerDownCapture={focus}
      onFocusCapture={focus}
      onPointerMove={move}
      onLostPointerCapture={() => {
        gesture.current = null;
      }}
    >
      <header
        className="titlebar"
        onPointerDown={(e) => start(e, false)}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button,a,input")) toggle();
        }}
      >
        <div className="lights">
          <button className="red" title={"Close " + app.title} onClick={() => finish("close")}>
            <X />
          </button>
          <button className="yellow" title={"Minimize " + app.title} onClick={() => finish("minimize")}>
            <Minus />
          </button>
          <button className="green" title={expand} onClick={toggle}>
            {maximized ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <strong>{app.title}</strong>
      </header>
      <div className="app-body">
        <AppBoundary>{children}</AppBoundary>
      </div>
      {!maximized && <div className="resize" aria-hidden onPointerDown={(e) => start(e, true)} />}
    </section>
  );
}
