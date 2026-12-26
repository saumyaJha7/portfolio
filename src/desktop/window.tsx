import {
  Component,
  useEffect,
  useRef,
  type CSSProperties,
  type Dispatch,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import { apps, fit, type AppId, type Frame, type Phase, type Rect, type windows } from "./registry";
import { smallScreen } from "./motion";
import { useWindowMotion } from "./use-window-motion";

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
  settled: (id: AppId, phase: Phase) => void;
  children: ReactNode;
};

type Gesture = { start: Rect; x: number; y: number; resize: boolean; pointer: number };

export function WindowFrame({ frame, active, layer, dispatch, settled, children }: Props) {
  const { id, maximized, phase, rect } = frame;
  const leaving = phase === "minimizing" || phase === "closing" || phase === "minimized";
  const inert = leaving || phase === "restoring";
  const app = apps[id];
  const panel = useRef<HTMLElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const measure = useWindowMotion(panel, frame, layer, settled);

  useEffect(() => {
    const el = panel.current;
    if (!active || inert || !el || el.contains(document.activeElement) || document.querySelector("dialog[open]")) return;
    const target = matchMedia("(pointer:fine)").matches && el.querySelector<HTMLElement>("[data-focus]");
    (target || el).focus({ preventScroll: true });
  }, [active, inert]);

  function start(e: PointerEvent<HTMLElement>, resize: boolean) {
    const el = panel.current;
    if (
      !el ||
      e.button !== 0 ||
      !e.isPrimary ||
      maximized ||
      (e.target as Element).closest("button,a,input,textarea,select") ||
      inert ||
      matchMedia(smallScreen).matches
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
    if (!g || g.pointer !== e.pointerId || !parent || inert || maximized) return;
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

  const toggle = () => {
    if (matchMedia(smallScreen).matches) return;
    measure();
    dispatch({ type: "maximize", id });
  };
  const focus = () => {
    if (!active && !inert) dispatch({ type: "open", id });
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
      hidden={phase === "minimized"}
      inert={inert}
      data-phase={phase}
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
          <button className="red" title={"Close " + app.title} onClick={() => dispatch({ type: "close", id })}>
            <X />
          </button>
          <button className="yellow" title={"Minimize " + app.title} onClick={() => dispatch({ type: "minimize", id })}>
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
