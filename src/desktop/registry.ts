export const apps = {
  finder: { title: "Finder", width: 850, height: 530, min: 490 },
  safari: { title: "Safari", width: 920, height: 590, min: 450 },
  contacts: { title: "Contacts", width: 640, height: 407, min: 380 },
  terminal: { title: "Terminal", width: 710, height: 460, min: 370 },
  ask: { title: "Ask Me", width: 408, height: 575, min: 335 },
};

export type AppId = keyof typeof apps;
export const appIds = Object.keys(apps) as AppId[];
export const pages = {
  work: "/projects",
  about: "/about",
  writings: "/blog",
  resume: "/resume",
} as const;

export function finderPath(view: string) {
  return Object.hasOwn(pages, view) ? pages[view as keyof typeof pages] : "/projects/" + view;
}

export type Rect = { x: number; y: number; width: number; height: number };
export type Phase = "opening" | "open" | "minimizing" | "minimized" | "restoring" | "maximizing" | "closing";
export type Frame = {
  id: AppId;
  rect?: Rect;
  phase: Phase;
  maximized?: boolean;
};

type Action =
  | { type: "open" | "minimize" | "maximize" | "close"; id: AppId }
  | { type: "settled"; id: AppId; phase: Phase }
  | { type: "move"; id: AppId; rect: Rect }
  | { type: "fit"; width: number; height: number };

export function fit(rect: Rect, width: number, height: number): Rect {
  const w = Math.min(width, rect.width);
  const h = Math.min(height, rect.height);
  return {
    width: w,
    height: h,
    x: Math.max(0, Math.min(width - w, rect.x)),
    y: Math.max(0, Math.min(height - h, rect.y)),
  };
}

// Back to front. A minimized window keeps its mounted application and local state.
export function windows(state: Frame[], action: Action): Frame[] {
  if (action.type === "fit") {
    return state.map((w) => (w.rect ? { ...w, rect: fit(w.rect, action.width, action.height) } : w));
  }
  const { id } = action;
  const current = state.find((w) => w.id === id);
  if (action.type === "open") {
    const phase = !current || current.phase === "closing" ? "opening"
      : current.phase === "minimized" || current.phase === "minimizing" ? "restoring"
      : current.phase;
    if (current && current === state.at(-1) && current.phase === phase) return state;
    return [...state.filter((w) => w.id !== id), { ...current, id, phase }];
  }
  if (!current) return state;
  const update = (patch: Partial<Frame>) =>
    state.map((w) => w === current ? { ...current, ...patch } : w);
  switch (action.type) {
    case "settled":
      if (action.phase !== current.phase || current.phase === "minimized" || current.phase === "open") return state;
      if (current.phase === "closing") return state.filter((w) => w !== current);
      return update({ phase: current.phase === "minimizing" ? "minimized" : "open" });
    case "close":
      if (current.phase === "minimized") return state.filter((w) => w !== current);
      return update({ phase: "closing" });
    case "minimize":
      return update({ phase: "minimizing" });
    case "maximize":
      return update({ phase: "maximizing", maximized: !current.maximized });
    case "move":
      return update({ rect: action.rect, phase: "open" });
  }
}
