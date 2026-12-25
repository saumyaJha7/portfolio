export const questions = [
  {
    id: "intro",
    question: "Tell me about yourself",
    aliases: ["Tell me about Saumya", "Who is Saumya Jha", "Who is Saumya"],
    answer:
      "Saumya Jha is a software engineer and IT undergraduate at the International Institute of Information Technology, Pune. He focuses on backend systems and also builds web, mobile and AI applications. At CampusCrafters, he worked on real-time chat, caching and cloud migration.",
  },
  {
    id: "projects",
    question: "What projects have you built?",
    aliases: ["What projects has Saumya built", "Projects you made"],
    answer:
      "Saumya’s four featured projects are LeetLab, a mobile coding app with a server-side judge, Jarvis, a voice-based meeting scheduler, AI Study Buddy, a PDF study assistant, and DebtGuardian, a debt consultation demo. He also built Cron Job Monitor to detect missed jobs and send downtime and recovery alerts.",
  },
  {
    id: "fit",
    question: "Why should we hire you?",
    aliases: ["Why should I hire you", "Why hire Saumya"],
    answer:
      "Saumya has worked on both the user-facing features and the systems behind them. At CampusCrafters, his Redis caching work cut page load time by 13%, and a move from Supabase to AWS reduced infrastructure costs by 25%. His own projects show how he handles hidden test cases, private PDFs and missed heartbeats.",
  },
  {
    id: "backend",
    question: "Show me your backend skills",
    aliases: ["Show me your backend engineering skills", "Show your backend skills"],
    answer:
      "Saumya works with Node.js, Express, PostgreSQL, MongoDB and Redis. He built Socket.IO chat at CampusCrafters and a protected submission API for LeetLab. In Cron Job Monitor, a worker checks heartbeat deadlines and BullMQ queues alerts with retries.",
  },
  {
    id: "stack",
    question: "What’s your tech stack?",
    aliases: ["What is your technology stack", "What tech stack does Saumya use"],
    answer:
      "Saumya uses TypeScript and JavaScript across React, Next.js, React Native and Expo. His backend work includes Node.js, Bun, Express, Supabase, PostgreSQL, MongoDB and Redis. He’s used AWS for infrastructure, Claude for document Q&A and ElevenLabs for voice interactions.",
  },
  {
    id: "work",
    question: "What experience do you have?",
    aliases: ["What is Saumya's work experience"],
    answer:
      "Saumya spent six months as a Founding Engineer Intern at CampusCrafters from March to September 2026. He designed the database schema, built real-time chat, refactored code and worked on caching and AWS migration. He also leads a 10-member AWS Student Builder Group development team.",
  },
  {
    id: "availability",
    question: "Are you open to internships?",
    aliases: ["Are you open to internship opportunities"],
    answer:
      "Yes. Saumya is open to software engineering internships and full-time roles. For timing and role details, email saumyajha.error@gmail.com.",
  },
] as const;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("’", "'")
    .trim()
    .replace(/[?!.]+$/, "")
    .replace(/\s+/g, " ");
export function faqFor(text: string) {
  const query = normalize(text);
  return questions.find((q) => [q.question, ...q.aliases].some((alias) => normalize(alias) === query));
}
