"use client";

import { Sparkles, Terminal as TerminalIcon, UserRound } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { featuredProjects } from "@/lib/content";
import { Dock, Menu, navigate } from "./chrome";
import { Folder } from "./art";
import { appIds, finderPath, pages, windows, type AppId, type Frame } from "./registry";
import { WindowFrame } from "./window";
import { Wallpaper } from "./wallpaper";
import Finder from "./finder";

const loading = () => (
  <p className="app-message" role="status">
    Opening…
  </p>
);
const Contacts = dynamic(() => import("./contacts"), { loading });
const Safari = dynamic(() => import("./safari"), { loading });
const Terminal = dynamic(() => import("./terminal"), { loading });
const Ask = dynamic(() => import("./ask"), { loading });
const Spotlight = dynamic(() => import("./spotlight"), { loading });

export default function Desktop({ initial }: { initial?: string }) {
  const [frames, dispatch] = useReducer(windows, initial ? ([{ id: "finder", phase: "open" }] as Frame[]) : []);
  const [view, setView] = useState(initial ?? "work");
  const [search, setSearch] = useState(false);
  const workspace = useRef<HTMLDivElement>(null);
  const active = frames.findLast((w) => w.phase !== "minimized")?.id;

  const launch = useCallback((id: AppId, destination?: string) => {
    if (id === "finder" && destination) {
      setView(destination);
      const path = finderPath(destination);
      if (location.pathname !== path || location.hash) window.history.pushState(null, "", path);
    }
    setSearch(false);
    dispatch({ type: "open", id });
  }, []);

  const settled = useCallback((id: AppId, phase: Frame["phase"]) => {
    dispatch({ type: "settled", id, phase });
    if (id === "finder" && phase === "closing") {
      setView("work");
      if (location.pathname !== "/" || location.hash) history.pushState(null, "", "/");
    }
  }, []);

  useEffect(() => {
    function syncRoute() {
      const hash = location.hash.slice(1);
      if (hash === "contact") return launch("contacts");
      if (hash === "skills") return launch("terminal");
      const aliases: Record<string, string> = {
        projects: "work",
        experiences: "about",
        about: "about",
        blog: "writings",
        resume: "resume",
      };
      const page = Object.keys(pages).find((key) => finderPath(key) === location.pathname);
      const project = featuredProjects.find((p) => finderPath(p.slug) === location.pathname);
      const target = Object.hasOwn(aliases, hash) ? aliases[hash] : (page ?? project?.slug);
      if (target) {
        setView(target);
        dispatch({ type: "open", id: "finder" });
      } else if (location.pathname === "/") {
        // A minimized Finder has no visible exit and is removed immediately.
        if (stage.querySelector('[data-app="finder"][hidden]')) setView("work");
        dispatch({ type: "close", id: "finder" });
      }
    }
    const stage = workspace.current!;
    if (location.hash) syncRoute();
    const viewport = window.visualViewport;
    function resize() {
      const height = viewport?.height ?? innerHeight;
      stage.parentElement!.style.setProperty(
        "--screen",
        height < innerHeight - 60 ? height + "px" : "100dvh",
      );
      stage.parentElement!.toggleAttribute("data-typing", height < innerHeight - 120);
      if (matchMedia("(min-width:701px) and (min-height:501px)").matches)
        dispatch({ type: "fit", width: stage.clientWidth, height: stage.clientHeight });
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    viewport?.addEventListener("resize", resize);
    window.addEventListener("popstate", syncRoute);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener("resize", resize);
      window.removeEventListener("popstate", syncRoute);
    };
  }, [launch]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || search) return;
      if (e.key === "/" && !(e.target as Element)?.closest("input,textarea,[contenteditable]")) {
        e.preventDefault();
        setSearch(true);
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [search]);

  function content(id: AppId) {
    switch (id) {
      case "finder":
        return <Finder view={view} go={(v) => launch("finder", v)} search={() => setSearch(true)} />;
      case "contacts":
        return <Contacts />;
      case "safari":
        return <Safari />;
      case "terminal":
        return <Terminal go={(v) => launch("finder", v)} exit={() => dispatch({ type: "close", id })} />;
      case "ask":
        return <Ask />;
    }
  }

  return (
    <main className="desktop" data-busy={!!active}>
      <Wallpaper />
      <Menu launch={launch} search={() => setSearch(true)} />
      <div className="home">
        <div className="welcome">
          <p>Hey, I’m Saumya! Welcome to my</p>
          <h1>Portfolio</h1>
          <div className="hero-actions">
            <button type="button" onClick={() => launch("finder", "about")}>
              <UserRound aria-hidden size="1em" /> About Me
            </button>
            <button type="button" onClick={() => launch("terminal")}>
              <TerminalIcon aria-hidden size="1em" /> Terminal
            </button>
            <button type="button" onClick={() => launch("ask")}>
              <Sparkles aria-hidden size="1em" /> Ask Me AI
            </button>
          </div>
        </div>
        <nav aria-label="Desktop shortcuts" className="folders">
          <a href={pages.resume} onClick={(e) => navigate(e, () => launch("finder", "resume"))}>
            <Image src="/resume.svg" alt="" width={80} height={70} draggable={false} unoptimized />
            <span>Resume.pdf</span>
          </a>
          {featuredProjects.map((p) => (
            <a
              key={p.slug}
              href={finderPath(p.slug)}
              onClick={(e) => navigate(e, () => launch("finder", p.slug))}
            >
              <Folder />
              <span>{p.title}</span>
            </a>
          ))}
        </nav>
      </div>
      <div ref={workspace} className="workspace">
        {/* Keep DOM order stable. Reparenting an iframe on focus reloads its page. */}
        {appIds.map((id) => {
          const index = frames.findIndex((w) => w.id === id);
          if (index === -1) return null;
          return (
            <WindowFrame
              key={id}
              frame={frames[index]}
              layer={index}
              dispatch={dispatch}
              active={id === active}
              settled={settled}
            >
              {content(id)}
            </WindowFrame>
          );
        })}
      </div>
      <Dock launch={launch} frames={frames} active={active} />
      {search && <Spotlight launch={launch} dismiss={() => setSearch(false)} />}
    </main>
  );
}
