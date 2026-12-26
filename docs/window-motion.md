# SaumyaOS window motion

[Watch the local Chromium recording](window-motion.webm) · [Previous minimize](window-before.png) · [New Genie minimize](window-after.png)

The screenshots pause two different minimize animations partway through their respective durations. The recording shows normal playback. These files live outside the web app's public assets.

## Files and responsibilities

| File | Change |
| --- | --- |
| `src/desktop/registry.ts` | The existing reducer owns the lifecycle and stacking order. A closed app has no frame. A minimized frame keeps its component, bounds and maximized flag. |
| `src/desktop/desktop.tsx` | Coordinates completion with Finder history and keeps app DOM order stable across focus changes. |
| `src/desktop/window.tsx` | Shares controls, focus, inert state, zoom measurement and drag handling across all five apps. |
| `src/desktop/terminal.tsx` | The exit command uses the shared close and focus sequence. |
| `src/desktop/chrome.tsx` | Renders live Dock labels and indicators. A ring means minimized, a white dot means active, a dark dot means running in the background. |
| `src/desktop/motion.ts` (new) | Central motion parameters and the pure function that calculates the edges of the funnel. |
| `src/desktop/use-window-motion.ts` (new) | Coordinates Web Animations, Genie, interruptions, reduced motion, resize and cleanup. |
| `src/desktop/genie.ts` (new) | Builds the temporary image and paints the curved window into an inert canvas. |
| `src/desktop/use-dock.ts` | Measures stable icon positions and pauses the spring during Genie flights and close. |
| `src/desktop/wallpaper.tsx` | Renders the local desktop SVG once at viewport size to avoid repeating its blur filters beneath translucent windows. |
| `src/app/globals.css`, `src/desktop/windows.css` | Style the Dock, desktop selection, traffic lights, focus, Spotlight and temporary canvas. |
| `tests/desktop.test.mjs` | Checks the lifecycle, stale callbacks, preserved bounds and nonlinear shape with targets on both sides. |

## Behavior and tuning

Edit `motion` in [motion.ts](../src/desktop/motion.ts). Durations are milliseconds. Opening takes 240, closing 175, zoom 300, Genie 450, fallback 275 and launch bounce 380. Adjust `bend` for the curvature, `strength` for maximum enlargement, `radius` in icon widths, and `stiffness` and `damping` for the Dock spring. The system reduced-motion preference skips window animations, bounce and magnification.

Zoom measures the old screen bounds, commits the destination layout and animates an inverse translation and scale back to identity. This keeps layout work out of the animation loop. Content that responds to a container breakpoint may reflow at the start of zoom.

The Genie measures the window and the rendered icon once. It serializes a detached window copy to an SVG image with local styles, captures current field values and scroll offsets, and composites loaded local pictures onto a source canvas. The animation clock starts once the source is painted. Adjacent scanlines share a draw call where both edges stay within half a physical pixel of the sampled curve. The lower rows bend first. The top then travels down the curved sides until both edges meet the icon. Restore walks the same curve backward. Clicking the Dock during minimize reverses at the current progress. Viewport changes settle the current transition and let the existing bounds logic refit the window.

The desktop keeps the CSS wallpaper for first paint, compact screens and unavailable canvas contexts. On larger screens a separate bitmap uses up to four million pixels and refreshes after resizing stops. The menu and Dock use translucent backgrounds without live backdrop filters. Dock expansion scales its background horizontally, keeping layout fixed. During close, a single Web Animations effect contracts the window to 94% while fading it to zero. The final frame stays in place until unmount.

Canvas resolution is capped at 1.5× and approximately 1.8 million pixels per surface. Animation frames run outside React. A late or failed decode falls back to a transform, as do compact layouts, unavailable drawing APIs, external images, iframes, video, embedded objects and existing canvases. The snapshot is local and transient. Text antialiasing, fonts, hover details and scrollbars can differ during flight. Live changes become visible on restore. No runtime or build dependency was added.

## Verification

Run `npm test`, `npm run lint`, `node node_modules/typescript/bin/tsc --noEmit`, `npm run build` and `npm run test:api`. For a local production preview use `npm start`.

- Local checks passed for 30 unit tests, lint, TypeScript, production build and the isolated API suite.
- In headless Chromium, opened, maximized, unmaximized, minimized, restored and closed all five apps. Checked drag, resize, scroll, typed input, minimized zoom, concurrent motion, mid-flight reactivation, viewport changes, repeated controls, reduced motion and cleanup.
- Checked Spotlight, project and résumé navigation, browser Back, Terminal exit, chat retention and clearing, and a sandboxed iframe with a local test response.
- Interrupted launch and zoom with minimize, verified keyboard focus returned to Finder’s Dock button, and repeated minimize and restore with canvas disabled.
- In a 1280 × 800 headless Chromium sample with the Safari window maximized, a canvas drop shadow caused 46 of 57 animation frame intervals to exceed 22 ms. Removing that filter gave 106 sampled intervals, none over 17 ms. First canvas observation took 18–49 ms across four transitions. These are local animation callback timings, not a guarantee of displayed frame rate.
- Checked touch emulation at 320 × 580, 375 × 812 and 740 × 390. Compared paused Finder flights in Chromium, Firefox and WebKit. WebKit reports the existing unsupported interactive-widget viewport setting. Native Safari, physical devices and assistive technology were not tested.
