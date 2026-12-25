import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { site } from "@/lib/content";
import { profiles } from "./profiles";
import "./contacts.css";

export default function Contacts() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Copied");
    } catch {
      setStatus("Select the address to copy it");
    }
  }
  return (
    <article className="contact">
      <h2>Let’s connect</h2>
      <p>
        I’m open to software engineering internships and full-time roles. Have a project or a role in
        mind? Send me a note.
      </p>
      <div className="email-row">
        <a className="email" href={"mailto:" + site.email}>
          <Mail />
          {site.email}
        </a>
        <button className="copy" aria-label="Copy email" onClick={copy}>
          {status === "Copied" ? <Check /> : <Copy />}
          <span role="status">{status || "Copy"}</span>
        </button>
      </div>
      <div className="profiles">
        {profiles.map(({ name, url, icon: Icon, color }) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: color }}
          >
            <Icon />
            <span>
              {name}
              <ArrowUpRight aria-hidden />
            </span>
          </a>
        ))}
      </div>
    </article>
  );
}
