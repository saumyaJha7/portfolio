import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/icons";
import { site } from "@/lib/content";

function LeetCode() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="m15 2-11 11q-1 2 1 4l4 4q3 3 7-1l1-1M7 10q5-5 10 0m-6 5h10" />
    </svg>
  );
}

export const social = [
  { name: "GitHub", url: site.github, icon: GithubIcon, color: "#25262b" },
  { name: "LinkedIn", url: site.linkedin, icon: LinkedinIcon, color: "#0969b4" },
  { name: "X", url: site.x, icon: TwitterIcon, color: "#111" },
];

export const profiles = [
  ...social,
  { name: "LeetCode", url: site.leetcode, icon: LeetCode, color: "#975000" },
];
