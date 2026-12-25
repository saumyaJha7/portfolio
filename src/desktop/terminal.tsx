import { useEffect, useRef, useState } from "react";
import { experiences, featuredProjects, skillGroups, site } from "@/lib/content";
import { posts, profile, skills } from "@/lib/profile";
import { categories, commands, completions, parse } from "@/lib/commands";
import { profiles } from "./profiles";
import "./terminal.css";

const prompt = "visitor@saumyaos:~$";
const external = { target: "_blank", rel: "noopener noreferrer" };

function Skills({ arg }: { arg: string }) {
  const groups = skillGroups.filter((g) => !arg || g.key === (arg === "database" ? "data" : arg));
  if (!groups.length && !["languages", "fundamentals"].includes(arg))
    return <i>Try skills {categories.join(" | ")}</i>;
  return (
    <>
      {(!arg || arg === "languages") && (
        <p>
          <b>Languages</b> · {skills.languages}
        </p>
      )}
      {groups.map((g) => (
        <div key={g.key}>
          <h3>{g.title}</h3>
          <p>{g.items.join(" · ")}</p>
          <p>
            <b>Related work</b> · {g.evidence}
          </p>
        </div>
      ))}
      {(!arg || arg === "fundamentals") && (
        <>
          <h3>Fundamentals</h3>
          <p>{skills.fundamentals}</p>
          <p>
            <b>Tools</b> · {skills.tools}
          </p>
          <p>
            <b>Studying</b> · {skills.study}
          </p>
        </>
      )}
    </>
  );
}

type Props = { go: (v: string) => void; exit: () => void };
type Entry = { input: string; history?: string[]; date?: string };

export default function Terminal({ go, exit }: Props) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const draft = useRef("");
  const field = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(pointer:fine)").matches) field.current?.focus();
  }, []);
  useEffect(() => {
    const node = scroll.current!;
    node.scrollTop = node.scrollHeight;
  }, [entries]);

  function result({ input, history: previous, date }: Entry) {
    const { name, arg } = parse(input);
    switch (name) {
      case "help":
        return (
          <>
            <dl>
              {Object.entries(commands).map(([key, desc]) => (
                <div style={{ display: "contents" }} key={key}>
                  <dt>
                    <button onClick={() => run(key)}>{key}</button>
                  </dt>
                  <dd>{desc}</dd>
                </div>
              ))}
            </dl>
            <p>Try skills {categories.join(" | ")}</p>
          </>
        );
      case "whoami":
        return (
          <p>
            {profile.intro} {profile.focus}
          </p>
        );
      case "skills":
        return <Skills arg={arg} />;
      case "projects":
        return (
          <ul>
            {featuredProjects.map((p) => (
              <li key={p.slug}>
                <button onClick={() => go(p.slug)}>{p.title}</button> · {p.tagline}
              </li>
            ))}
          </ul>
        );
      case "experience":
        return (
          <>
            {experiences.map((j) => (
              <p key={j.organization}>
                <b>
                  {j.role} · {j.organization}
                </b>{" "}
                ({j.period})<br />
                {j.description}
              </p>
            ))}
            <p>{profile.achievement}</p>
          </>
        );
      case "education":
        return profile.education;
      case "contact":
        return <a href={"mailto:" + site.email}>{site.email}</a>;
      case "socials":
        return (
          <ul>
            {profiles.map((p) => (
              <li key={p.url}>
                <a {...external} href={p.url}>
                  {p.name} ↗
                </a>
              </li>
            ))}
          </ul>
        );
      case "writings":
        return (
          <ul>
            {posts.map((p) => (
              <li key={p.title}>
                <a {...external} href={p.articleUrl}>
                  {p.title} ↗
                </a>
              </li>
            ))}
          </ul>
        );
      case "resume":
        return (
          <a href={site.resumeUrl} download>
            Download PDF
          </a>
        );
      case "history":
        return <pre>{previous?.map((c, i) => i + 1 + "  " + c).join("\n")}</pre>;
      case "date":
        return date;
      case "neofetch":
        return (
          <pre>{`   /\\     SaumyaOS
  /__\\    ─────────────────────
  \\  /    User     Saumya Jha
   \\/     Role     Software Engineer
          Focus    Backend & systems
          Runtime  Node.js · Bun
          Status   Open to opportunities`}</pre>
        );
      default:
        return <i>Command not found. Type help to see what’s available.</i>;
    }
  }

  function run(text: string) {
    const input = text.trim();
    if (!input) return;
    const next = [...history, input].slice(-100);
    setHistory(next);
    setCursor(next.length);
    setValue("");
    draft.current = "";
    const { name } = parse(input);
    if (name === "exit") {
      exit();
      document.getElementById("dock-terminal")?.focus();
      return;
    }
    if (name === "resume") go("resume");
    if (name === "clear") setEntries([]);
    else
      setEntries(
        [
          ...entries,
          {
            input,
            history: name === "history" ? next : undefined,
            date: name === "date" ? new Date().toLocaleString() : undefined,
          },
        ].slice(-80),
      );
    field.current?.focus();
  }

  return (
    <div
      className="terminal"
      ref={scroll}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a,button") && !window.getSelection()?.toString())
          field.current?.focus();
      }}
    >
      <div role="log" aria-label="Command output">
        {!history.length && (
          <div className="response">
            <p>
              <strong>Welcome to SaumyaOS Terminal.</strong>
            </p>
            <p>Explore my skills, projects and experience.</p>
            <p>
              Type <button onClick={() => run("help")}>help</button> to get started, or try{" "}
              <button onClick={() => run("neofetch")}>neofetch</button>.
            </p>
          </div>
        )}
        {entries.map((e, i) => (
          <div key={i}>
            <strong>{prompt}</strong> {e.input}
            <div className="response">{result(e)}</div>
          </div>
        ))}
      </div>
      <form
        className="prompt"
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        <strong>{prompt}</strong>
        <input
          data-focus
          ref={field}
          aria-label="Terminal command"
          value={value}
          maxLength={300}
          enterKeyHint="go"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            setValue(e.target.value);
            setCursor(history.length);
          }}
          onKeyDown={(e) => {
            if (e.key === "Tab" && !e.shiftKey && value) {
              const matches = completions(value);
              if (matches.length === 1 && matches[0] !== value) {
                e.preventDefault();
                setValue(matches[0]);
              }
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              if (cursor === history.length) draft.current = value;
              const i = Math.max(0, Math.min(history.length, cursor + (e.key === "ArrowUp" ? -1 : 1)));
              setCursor(i);
              setValue(history[i] ?? draft.current);
            }
          }}
        />
      </form>
    </div>
  );
}
