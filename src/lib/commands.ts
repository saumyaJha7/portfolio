export const commands = {
  help: "List commands",
  whoami: "Professional introduction",
  skills: "Explore skills by category",
  projects: "Open a project in Finder",
  experience: "Experience and leadership",
  education: "Degree and institution",
  contact: "Email Saumya",
  socials: "Professional profiles",
  resume: "View and download the résumé",
  writings: "Read both Medium articles",
  neofetch: "Show the SaumyaOS profile",
  history: "List commands this session",
  clear: "Clear the display",
  date: "Local date and time",
  exit: "Close Terminal",
};
export const categories = [
  "backend",
  "frontend",
  "mobile",
  "database",
  "cloud",
  "ai",
  "languages",
  "fundamentals",
];

export function parse(raw: string) {
  const [name, ...args] = raw.trim().toLowerCase().split(/\s+/);
  return {
    name: Object.hasOwn(commands, name) ? (name as keyof typeof commands) : null,
    arg: args.join(" "),
  };
}

export function completions(raw: string) {
  const text = raw.toLowerCase().trimStart();
  return [...Object.keys(commands), ...categories.map((s) => "skills " + s)].filter((c) =>
    c.startsWith(text),
  );
}
