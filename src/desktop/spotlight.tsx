import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { featuredProjects, skillGroups } from "@/lib/content";
import { posts } from "@/lib/profile";
import { apps, appIds, type AppId } from "./registry";

type Result = { label: string; hint: string; terms?: string; id: AppId; view?: string; url?: string };
const results: Result[] = [
  {
    label: "About Me",
    hint: "Finder",
    terms: "education experience leadership Saumya Jha AWS CampusCrafters",
    id: "finder",
    view: "about",
  },
  { label: "Resume", hint: "PDF", id: "finder", view: "resume" },
  { label: "Projects", hint: "Finder", id: "finder", view: "work" },
  { label: "Writings", hint: "Finder", terms: "blog", id: "finder", view: "writings" },
  ...featuredProjects.map((p) => ({
    label: p.title,
    hint: "Project",
    id: "finder" as const,
    view: p.slug,
    terms: p.tags.join(" "),
  })),
  ...appIds.map((id) => ({ label: apps[id].title, hint: "Application", id })),
  ...posts.map((p) => ({ label: p.title, hint: "Medium", id: "finder" as const, url: p.articleUrl })),
  ...skillGroups.map((s) => ({
    label: s.title,
    hint: "Skills",
    id: "finder" as const,
    view: "about",
    terms: s.items.join(" "),
  })),
];

export default function Spotlight({
  launch,
  dismiss,
}: {
  launch: (id: AppId, view?: string) => void;
  dismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const filtered = results.filter((r) =>
    [r.label, r.hint, r.terms].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    ref.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [index, query]);

  function choose(r: Result) {
    ref.current?.close();
    if (r.url) {
      window.open(r.url, "_blank", "noopener,noreferrer");
      dismiss();
    } else launch(r.id, r.view);
  }
  return (
    <dialog
      ref={ref}
      aria-label="Spotlight"
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div className="search-panel">
        <div>
          <Search />
          <input
            placeholder="Search SaumyaOS"
            role="combobox"
            aria-label="Search SaumyaOS"
            aria-expanded="true"
            aria-controls="matches"
            aria-activedescendant={filtered.length ? "match" + index : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (!filtered.length) return;
              if (e.key === "Enter") {
                e.preventDefault();
                choose(filtered[index]);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((index + (e.key === "ArrowDown" ? 1 : -1) + filtered.length) % filtered.length);
              }
            }}
          />
          <button title="Close search" onClick={dismiss}>
            <X />
          </button>
        </div>
        <ul id="matches" aria-label="Results" role="listbox">
          {filtered.map((r, i) => (
            <li
              key={r.label}
              id={"match" + i}
              role="option"
              aria-selected={index === i}
              onClick={() => choose(r)}
            >
              {r.label}
              <small>
                {r.hint}
                {r.url && <ArrowUpRight size={14} />}
              </small>
            </li>
          ))}
        </ul>
        {!filtered.length && (
          <p role="status" className="app-message">
            No results. Try a skill or project name.
          </p>
        )}
      </div>
    </dialog>
  );
}
