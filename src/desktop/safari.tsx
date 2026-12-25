import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  House,
  RotateCw,
  Search,
} from "lucide-react";
import { resolveAddress, externalOnly } from "@/lib/address";
import { social } from "./profiles";
import { navigate } from "./chrome";
import "./safari.css";

function Google() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="4.1">
      <path d="M4 7A9 9 0 0 1 18.4 5" stroke="#e94235" />
      <path d="M4.3 16.8A9 9 0 0 1 4 7" stroke="#fabb05" />
      <path d="M4 16A9 9 0 0 0 18.4 19" stroke="#34a853" />
      <path d="M17.1 19.5Q21.3 17 21 12H12" stroke="#4285f4" />
    </svg>
  );
}
const favorites = [
  ...social,
  { name: "Google", url: "https://www.google.com/", color: "#fff", icon: Google },
];

export default function Safari() {
  const [history, setHistory] = useState([""]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const current = history[index];

  function visit(value: string) {
    const address = value === "" ? "" : resolveAddress(value);
    if (address === null) {
      setError(true);
      return;
    }
    if (address !== current) {
      const next = [...history.slice(0, index + 1), address].slice(-40);
      setHistory(next);
      setIndex(next.length - 1);
    } else setReload((n) => n + 1);
    setText(address);
    setError(false);
  }

  function step(n: number) {
    setIndex(n);
    setText(history[n]);
    setError(false);
  }

  return (
    <>
      <form
        className="web-bar"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) visit(text);
        }}
      >
        <button type="button" title="Back" disabled={!index} onClick={() => step(index - 1)}>
          <ChevronLeft />
        </button>
        <button
          type="button"
          title="Forward"
          disabled={index === history.length - 1}
          onClick={() => step(index + 1)}
        >
          <ChevronRight />
        </button>
        <button type="button" title="Start page" onClick={() => visit("")}>
          <House />
        </button>
        <div className="address">
          {current ? <Globe /> : <Search />}
          <input
            aria-label="Search or enter website"
            placeholder="Search or enter website"
            maxLength={2048}
            value={text}
            autoCorrect="off"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setError(false);
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") step(index);
            }}
          />
          {current && current === text ? (
            <button type="button" title="Refresh" onClick={() => setReload((n) => n + 1)}>
              <RotateCw />
            </button>
          ) : (
            <button title="Go" disabled={!text.trim()}>
              <ArrowRight />
            </button>
          )}
        </div>
      </form>
      {error && (
        <p role="alert" className="web-error">
          Enter a search term or a valid HTTP or HTTPS address without credentials.
        </p>
      )}
      {current ? (
        <Website key={current + reload} url={current} />
      ) : (
        <section className="favorites">
          <h2>Favorites</h2>
          <div>
            {favorites.map(({ name, url, color, icon: Icon }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => navigate(e, () => visit(url))}
              >
                <span style={{ backgroundColor: color }}>
                  <Icon />
                </span>
                {name}
              </a>
            ))}
          </div>
          <p>Enter a website above or search with Google.</p>
        </section>
      )}
    </>
  );
}

function Website({ url }: { url: string }) {
  const [loading, setLoading] = useState(true);
  const external = externalOnly(url, location.origin);
  return (
    <div className="website">
      {external ? (
        <section className="outside">
          <Globe size={34} />
          <h2>{new URL(url).hostname}</h2>
          <p>Open this site in a new tab to continue.</p>
        </section>
      ) : (
        <>
          {loading && <div role="status" aria-label="Loading site" className="web-loader" />}
          <iframe
            title="Website preview"
            src={url}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'"
            onLoad={() => setLoading(false)}
          />
        </>
      )}
      <div className="browser-foot">
        <span>
          {external ? "External website" : "Some websites block previews or limit interactions."}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer">
          Open in New Tab <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
