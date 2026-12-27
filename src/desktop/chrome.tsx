import { useEffect, useState, type MouseEvent } from "react";
import { Layers, Moon, Search, Sun, Wifi, WifiOff } from "lucide-react";
import { toggleTheme } from "./theme";
import { appIds, apps, pages, type AppId, type Frame } from "./registry";
import { AppIcon } from "./art";
import { useDock } from "./use-dock";
import { site } from "@/lib/content";

function Status() {
  const [now, setNow] = useState<Date>();
  const [online, setOnline] = useState(true);
  useEffect(() => {
    function update() {
      setNow(new Date());
      setOnline(navigator.onLine);
    }
    update();
    const timer = window.setInterval(update, 10000);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <>
      <span
        className="network"
        role="img"
        aria-label={online ? "Online" : "Offline"}
        title={online ? "Online" : "Offline"}
      >
        {online ? <Wifi /> : <WifiOff />}
      </span>
      <time dateTime={now?.toISOString()}>
        <span>
          {now
            ?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
            .replace(",", "")}{" "}
        </span>
        {now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
      </time>
    </>
  );
}

type Launch = (id: AppId, view?: string) => void;

export function navigate(e: MouseEvent<HTMLAnchorElement>, open: () => void) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  open();
}

export function Menu({ launch, search }: { launch: Launch; search: () => void }) {
  return (
    <nav className="menu" aria-label="Portfolio">
      <a
        className="brand"
        href={pages.about}
        title="About Saumya Jha"
        onClick={(e) => navigate(e, () => launch("finder", "about"))}
      >
        <Layers aria-hidden strokeWidth={2.6} fill="currentColor" />
        SaumyaOS
      </a>
      <a href={pages.work} onClick={(e) => navigate(e, () => launch("finder", "work"))}>
        Projects
      </a>
      <a href={"mailto:" + site.email} onClick={(e) => navigate(e, () => launch("contacts"))}>
        Contact
      </a>
      <a href={site.resumeUrl} onClick={(e) => navigate(e, () => launch("finder", "resume"))}>
        Resume
      </a>
      <div className="status">
        <button type="button" className="theme-toggle" title="Toggle light and dark mode" onClick={toggleTheme}>
          <span className="to-dark">
            <Moon aria-hidden />
            <span className="sr-only">Switch to dark mode</span>
          </span>
          <span className="to-light">
            <Sun aria-hidden />
            <span className="sr-only">Switch to light mode</span>
          </span>
        </button>
        <button id="spotlight" onClick={search} title="Search portfolio (/)">
          <Search aria-hidden />
        </button>
        <Status />
      </div>
    </nav>
  );
}

export function Dock({ launch, frames, active }: { launch: Launch; frames: Frame[]; active?: AppId }) {
  const dock = useDock(frames);
  return (
    <nav ref={dock} className="dock" aria-label="Applications">
      {appIds.map((id) => {
        const frame = frames.find((w) => w.id === id);
        const title = apps[id].title;
        const minimized = frame?.phase === "minimized";
        return (
          <button
            key={id}
            id={"dock-" + id}
            onClick={() => launch(id)}
            aria-label={title}
            aria-describedby={frame ? "state-" + id : undefined}
            aria-pressed={id === active}
            data-open={!!frame}
            data-minimized={minimized}
          >
            <span className="dock-icon">
              <AppIcon id={id} />
            </span>
            {frame && <span hidden id={"state-" + id}>{minimized ? "Minimized" : "Running"}</span>}
            <span className="tip" aria-hidden>
              {minimized ? "Restore " : ""}
              {title}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
