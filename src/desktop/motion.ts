export type Transition = {
  dispose: () => void;
  reverse?: (done: () => void) => void;
  setLayer?: (index: number) => void;
};

export const motion = {
  open: 240,
  close: 175,
  maximize: 300,
  genie: 450,
  fallback: 275,
  bend: 1,
  bounce: 380,
  strength: 0.38,
  radius: 1.85, // In icon widths
  stiffness: 360,
  damping: 33,
  reduced: "(prefers-reduced-motion: reduce)",
  easeOut: "cubic-bezier(.18,.78,.2,1)",
  closeEase: "cubic-bezier(.25,.1,.4,1)",
};

export const smallScreen = "(max-width: 700px), (max-height: 500px)";

function smooth(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

// In source-relative CSS pixels. Draw rows through the same funnel in either direction.
export function funnel(progress: number, width: number, height: number, x: number, y: number, neck: number) {
  const bend = smooth(progress / 0.52);
  const top = y * smooth((progress - 0.18) / 0.82);
  const bottom = height + (y - height) * smooth(progress / 0.62);
  const depth = bottom - top;
  function row(fraction: number) {
    // First pinch the foot, then feed the head down the already bent sides.
    const t = smooth((top + fraction * depth) / bottom);
    const pull = bend * (t + (smooth(t) - t) * Math.min(1, motion.bend * 0.72));
    const span = width + (neck - width) * pull;
    return { left: (x - neck / 2) * pull, width: span };
  }
  return { top, bottom, row, opacity: 1 - smooth((progress - 0.88) / 0.12) };
}

// Both edges move monotonically along the funnel. Combine consecutive rows
// only while both edges stay within one physical pixel of the first row.
export function strips(
  shape: ReturnType<typeof funnel>, rows: number, scale: number,
  paint: (start: number, count: number, left: number, width: number) => void,
) {
  if (rows <= 0) return;
  let start = 0;
  let first = shape.row(.5 / rows);
  let last = first;
  for (let i = 1; i < rows; i++) {
    const next = shape.row((i + .5) / rows);
    const dx = next.left - first.left;
    if (Math.max(Math.abs(dx), Math.abs(dx + next.width - first.width)) * scale >= 1) {
      paint(start, i - start, (first.left + last.left) / 2, (first.width + last.width) / 2);
      start = i;
      first = next;
    }
    last = next;
  }
  paint(start, rows - start, (first.left + last.left) / 2, (first.width + last.width) / 2);
}
