import Image from "next/image";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronLeft,
  CircleUser,
  Download,
  FileText,
  Newspaper,
  Search,
} from "lucide-react";
import {
  archiveProjects,
  experiences,
  featuredProjects,
  site,
  skillGroups,
  type Project,
} from "@/lib/content";
import { posts, profile } from "@/lib/profile";
import { navigate } from "./chrome";
import { Folder } from "./art";
import { finderPath } from "./registry";
import "./finder.css";

const favourites = [
  ["work", "Work", BriefcaseBusiness],
  ["about", "About Me", CircleUser],
  ["writings", "Writings", Newspaper],
  ["resume", "Resume", FileText],
] as const;

const external = { target: "_blank", rel: "noopener noreferrer" };

type Go = (view: string) => void;

export default function Finder({ view, go, search }: { view: string; go: Go; search: () => void }) {
  const project = featuredProjects.find((p) => p.slug === view);
  function destination(id: string) {
    return {
      href: finderPath(id),
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => navigate(e, () => go(id)),
      "aria-current": view === id ? ("page" as const) : undefined,
    };
  }
  return (
    <div className="finder">
      <button className="find" title="Search portfolio" onClick={search}>
        <Search size={18} />
      </button>
      <nav className="sidebar" aria-label="Finder locations">
        <h2>Favourites</h2>
        {favourites.map(([key, label, Icon]) => (
          <a key={key} {...destination(key)}>
            <Icon size={17} />
            {label}
          </a>
        ))}
        <h2>My Projects</h2>
        {featuredProjects.map((p) => (
          <a className="shortcut" title={p.title} key={p.slug} {...destination(p.slug)}>
            <Folder />
            <span>{p.title}</span>
          </a>
        ))}
      </nav>
      <div className="files" key={view} role="region" aria-label={project?.title ?? view} tabIndex={0}>
        {project && (
          <article className="document">
            <a {...destination("work")} className="return">
              <ChevronLeft size={16} /> Work
            </a>
            <ProjectPage project={project} />
          </article>
        )}
        {view === "work" && (
          <>
            <div className="work-grid">
              {featuredProjects.map((p) => (
                <a key={p.slug} {...destination(p.slug)}>
                  <Folder />
                  <span>{p.title}</span>
                </a>
              ))}
            </div>
            <details className="archive">
              <summary>More projects</summary>
              {archiveProjects.map((p) => (
                <a key={p.href} href={p.href} {...external}>
                  <b>{p.title} ↗</b>
                  <span>{p.description}</span>
                </a>
              ))}
            </details>
          </>
        )}
        {view === "about" && <About />}
        {view === "writings" && (
          <article className="document">
            <h2>Writings</h2>
            {posts.map((p) => (
              <a className="post" key={p.title} href={p.articleUrl} {...external}>
                <Image src={p.imageUrl} alt="" width={135} height={88} />
                <div>
                  <small>Medium ↗</small>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                </div>
              </a>
            ))}
          </article>
        )}
        {view === "resume" && (
          <div className="resume">
            <div className="actions">
              <a href={site.resumeUrl} {...external}>
                View PDF <ArrowUpRight />
              </a>
              <a href={site.resumeUrl} download>
                Download <Download />
              </a>
            </div>
            <a href={site.resumeUrl} {...external}>
              <Image
                unoptimized
                width={1198}
                height={1550}
                src="/resume-preview.webp"
                alt="Saumya Jha’s one-page resume. Open the PDF to read or print."
              />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function About() {
  return (
    <article className="document">
      <h2>Saumya Jha</h2>
      <p className="availability">{site.availability}</p>
      <p>{profile.intro}</p>
      <p>{profile.focus}</p>
      <h3>Experience &amp; leadership</h3>
      {experiences.map((job) => (
        <section key={job.organization}>
          <strong>
            {job.role} · {job.organization}
          </strong>
          <small>{job.period}</small>
          <p>{job.description}</p>
          {job.links.map((link) => (
            <a className="inline-link" key={link.href} href={link.href} {...external}>
              {link.label} ↗
            </a>
          ))}
        </section>
      ))}
      <p>{profile.achievement}</p>
      <h3>Education</h3>
      <p>{profile.education}</p>
      <h3>Technical skills</h3>
      {skillGroups.map((s) => (
        <p key={s.key}>
          <strong>{s.title}</strong> · {s.items.join(", ")}
        </p>
      ))}
    </article>
  );
}

function ProjectPage({ project: p }: { project: Project }) {
  const visual = p.visual;
  return (
    <>
      <h2>{p.title}</h2>
      <p>{p.description}</p>
      <div className="actions">
        {p.links.map((l) => (
          <a key={l.href} href={l.href} {...external}>
            {l.label} <ArrowUpRight />
          </a>
        ))}
      </div>
      {p.note && <p className="scope">{p.note.text}</p>}
      {visual.kind === "phone" && (
        <div className="phones">
          {visual.screens.map((s) => (
            <a {...external} href={s.src} key={s.src}>
              <Image src={s.src} alt={s.alt} width={178} height={385} />
            </a>
          ))}
        </div>
      )}
      {visual.kind === "browser" && (
        <a {...external} href={visual.src}>
          <Image className="browser-screen" src={visual.src} alt={visual.alt} width={650} height={400} />
        </a>
      )}
      {visual.kind === "system" && (
        <figure>
          <ol className="flow">
            {visual.nodes.map((n) => (
              <li key={n.label}>
                <b>{n.label}</b>
                <span>{n.detail}</span>
              </li>
            ))}
          </ol>
          <figcaption>{visual.note}</figcaption>
        </figure>
      )}
      <h3>Problem</h3>
      <p>{p.overview.problem}</p>
      <p>{p.overview.users}</p>
      <h3>What I built</h3>
      <p>{p.overview.product}</p>
      <ul>
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <h3>Architecture &amp; implementation</h3>
      {p.engineering.map((e) => (
        <p key={e.label}>
          <strong>{e.label}</strong> · {e.detail}
        </p>
      ))}
      <h3>Challenges &amp; tradeoffs</h3>
      {p.challenges.map((c) => (
        <p key={c.title}>
          <strong>{c.title}</strong> · {c.detail}
        </p>
      ))}
      <h3>Stack</h3>
      {p.stack.map((s) => (
        <p key={s.label}>
          <strong>{s.label}</strong> · {s.items.join(", ")}
        </p>
      ))}
    </>
  );
}
