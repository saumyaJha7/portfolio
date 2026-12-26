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
  easeIn: "cubic-bezier(.4,0,.85,.55)",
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
