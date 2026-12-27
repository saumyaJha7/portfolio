import "server-only";
import { archiveProjects, experiences, featuredProjects, site, skillGroups } from "@/lib/content";
import { posts, profile, skills } from "@/lib/profile";
import { projects } from "./projects";
import { buildSelector } from "./selection";

const internship = experiences.find((job) => job.organization === "CampusCrafters")!;
const leadership = experiences.find((job) => job.role === "Development Lead")!;
const common = {
  unknown: "I don’t have verified information about that detail in Saumya’s portfolio.",
  clarify: "Which of Saumya’s projects do you mean?",
  rationale: "The available project notes don’t document the reason for that choice.",
  measures: "I couldn’t verify that usage figure or performance claim from Saumya’s published work.",
  decline: "I can help with Saumya’s projects, skills and professional background. Try asking about a specific project or engineering decision.",
  terms: "Saumya hasn’t published salary expectations, a start date or relocation preferences here. You can ask him directly at " + site.email + ".",
  intro: "Saumya Jha is a software engineer and IT undergraduate based in Pune. He focuses on backend systems and also builds web, mobile and AI applications.",
  education: "Saumya’s education — " + profile.education + ".",
  achievement: "Saumya led a team to the Smart India Hackathon 2026 finals, covering problem solving, development and presentation.",
  work: `Saumya was a ${internship.role} at ${internship.organization} (${internship.period}). He designed the database schema, built Socket.IO chat and reviewed and refactored application code.`,
  impact: "At CampusCrafters, Saumya reports that Redis caching reduced page load time by 13% and migrating from Supabase to AWS cut infrastructure costs by 25%.",
  work_stack: "At CampusCrafters, Saumya worked with " + internship.focus.join(", ") + ".",
  leadership: `Saumya is Development Lead at the AWS Student Builder Group (${leadership.period}). He leads a 10-member student team, mentors developers and guides cloud projects.`,
  focus: "Saumya is exploring distributed systems, cloud infrastructure and production operations.",
  sensors: "Saumya has expressed interest in offline-first mobile apps and sensor-based driving safety. I don’t have a verified sensor implementation or results to describe.",
  availability: "Saumya is open to software engineering internships and full-time roles. Contact him at " + site.email + ".",
  email: "Saumya’s professional email is " + site.email + ".",
  github: "Saumya’s GitHub profile is " + site.github,
  linkedin: "Saumya’s LinkedIn profile is " + site.linkedin,
  social: "You can find Saumya on X at " + site.x,
  leetcode: "Saumya’s LeetCode profile is " + site.leetcode,
  resume: "Saumya’s résumé is available at " + site.url + site.resumeUrl,
  portfolio: "SaumyaOS is Saumya’s Next.js portfolio. Finder opens case studies, Safari previews sites, Contacts has professional links, and Terminal supports local portfolio commands.",
  assistant: "Ask Me answers common questions locally. For custom questions Gemini or, when unavailable, Groq writes an original reply based on reviewed portfolio facts. The server checks the sources and requests a separate factual review before showing the reply. Chat history stays in memory until the window closes or the page reloads.",
  featured: "Saumya’s four featured projects are LeetLab, a mobile coding app, Jarvis, a voice scheduler, AI Study Buddy, a PDF study assistant, and DebtGuardian, a debt consultation demo.",
  archive: "Saumya’s additional projects include Cron Job Monitor, tweetTube, NextJs Auth and Expense Tracker.",
  fit: "Saumya’s backend work includes a code judge for LeetLab, a PDF processing pipeline for AI Study Buddy and incident detection for Cron Job Monitor.",
  languages: "Saumya lists these programming languages — " + skills.languages + ".",
  tools: "Saumya’s development tools include " + skills.tools + ".",
  fundamentals: "Saumya lists these engineering fundamentals — " + skills.fundamentals + ".",
  study_topics: "Saumya’s study topics include " + skills.study + ".",
  ...Object.fromEntries(skillGroups.map((group) => [
    "skills_" + group.key, "Saumya lists " + group.items.join(", ") + " under " + group.title + ".",
  ])),
  ...Object.fromEntries(posts.map((post, index) => [
    "article_" + index, "Saumya wrote “" + post.title + "” on Medium. " + post.articleUrl,
  ])),
};

const links = new Map([
  ...featuredProjects.map((p) => [p.title, p.links.find((l) => l.kind === "code")!.href] as const),
  ...archiveProjects.map((p) => [p.title, p.href] as const),
]);
const groups = Object.fromEntries(Object.entries(projects).map(([key, p]) => {
  const url = links.get(key === "jarvis" ? "Jarvis — Meeting Scheduler" : p.name);
  if (!url) throw Error("Missing portfolio repository for " + p.name);
  return [key, { ...p, facts: { ...p.facts, source: p.name + " on GitHub — " + url } }];
}));

export const selectKnowledge = buildSelector(common, groups);
