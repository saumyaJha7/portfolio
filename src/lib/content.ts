/**
 * All portfolio content lives here so the section components stay presentational.
 * Everything below is either taken from the previous site or from the public
 * project repositories (README / source tree). No invented metrics or features.
 */

export const site = {
  name: "Saumya Jha",
  role: "Software Engineer",
  email: "saumyajha.error@gmail.com",
  url: "https://saumyajha.xyz",
  github: "https://github.com/saumyaJha7",
  githubHandle: "saumyaJha7",
  linkedin: "https://www.linkedin.com/in/jhasaumya/",
  linkedinHandle: "jhasaumya",
  x: "https://x.com/SaumyaJ92279765",
  xHandle: "SaumyaJ92279765",
  /**
   * No resume PDF exists in the repo yet. The CTA points at LinkedIn for now;
   * replace this with "/resume.pdf" (or a hosted URL) when the file is ready.
   */
  resumeUrl: "https://www.linkedin.com/in/jhasaumya/",
  availability: "Open to software engineering internships and full-time roles",
};

export const navLinks = [
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experiences" },
  { label: "Skills", href: "/#skills" },
  { label: "Writing", href: "/#blog" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export const footerSections = [
  {
    title: "Navigate",
    links: [
      { label: "Projects", href: "/#projects" },
      { label: "Experience", href: "/#experiences" },
      { label: "Skills", href: "/#skills" },
      { label: "About", href: "/#about" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Writing", href: "/#blog" },
      { label: "Contact", href: "/#contact" },
      { label: "All projects", href: "/projects" },
      { label: "Resume", href: site.resumeUrl, external: true },
    ],
  },
  {
    title: "Social",
    links: [
      { label: "GitHub", href: site.github, external: true },
      { label: "LinkedIn", href: site.linkedin, external: true },
      { label: "X", href: site.x, external: true },
      { label: "Email", href: `mailto:${site.email}` },
    ],
  },
];

export type ProjectLink = {
  label: string;
  href: string;
  kind: "code" | "live";
};

export type ProjectVisual =
  | { kind: "phone"; screens: { src: string; alt: string }[] }
  | { kind: "browser"; src: string; alt: string; url: string }
  | {
      kind: "system";
      title: string;
      nodes: { label: string; detail: string }[];
      note: string;
    };

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  status: "Live" | "Open source";
  tags: string[];
  links: ProjectLink[];
  visual: ProjectVisual;
  overview: { problem: string; users: string; product: string };
  features: string[];
  engineering: { label: string; detail: string }[];
  challenges: { title: string; detail: string }[];
  stack: { label: string; items: string[] }[];
  note?: { label: string; text: string };
};

export const featuredProjects: Project[] = [
  {
    slug: "leetlab",
    title: "LeetLab",
    tagline: "A mobile LeetCode client with a server-side judge.",
    description:
      "Browse problems, write JavaScript, Python or Java in the app, and submit against hidden test cases with a per-case verdict.",
    status: "Open source",
    tags: ["React Native", "Expo", "Supabase", "CodeBox"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/saumyaJha7/LeetLab",
        kind: "code",
      },
    ],
    visual: {
      kind: "phone",
      screens: [
        {
          src: "/projects/leetlab-home.jpeg",
          alt: "LeetLab home screen with a practice prompt and weekly activity",
        },
        {
          src: "/projects/leetlab-editor.jpeg",
          alt: "LeetLab in-app code editor with Java selected",
        },
      ],
    },
    overview: {
      problem:
        "Practising data structures and algorithms usually means sitting at a desktop browser. LeetLab brings the browse, solve and submit loop to a phone.",
      users:
        "Students and engineers who want to practise in short sessions without opening a laptop.",
      product:
        "An Expo app with a problem library, an in-app editor and a judge that returns Accepted, Wrong Answer or Error with per-case detail.",
    },
    features: [
      "Problem library with search, tag filters and explicit loading, error and empty states.",
      "Problem detail with statement, examples, hints, constraints and acceptance rate.",
      "In-app editor with JavaScript, Python and Java starter templates.",
      "Judge result screen with passed count and expected-versus-actual output.",
      "Google Sign-In through Supabase, with protected tabs and a persisted session.",
      "Profile with an activity heatmap and sign-out.",
    ],
    engineering: [
      {
        label: "Client",
        detail:
          "Expo Router app with Zustand stores. Problem data is read from Supabase Postgres.",
      },
      {
        label: "Judge API",
        detail:
          "POST /api/submit verifies the bearer JWT, loads hidden test cases with the service-role key, calls a Judge0-compatible CodeBox instance and compares stdout.",
      },
      {
        label: "Data access",
        detail:
          "Supabase row-level security protects user data, and column-level grants keep test_cases out of every client read.",
      },
      {
        label: "Difficulty",
        detail:
          "Difficulty is derived from acceptance rate at read time (60% or more is Easy, 40% or more is Medium, otherwise Hard) instead of stored as a column.",
      },
      {
        label: "Delivery",
        detail:
          "EAS Build with continuous native generation, so there are no checked-in ios/ or android/ directories.",
      },
    ],
    challenges: [
      {
        title: "Keeping hidden tests hidden",
        detail:
          "The judge needs the test cases; the client must never see them. The submission route is the only reader and uses the service role, while the table is not readable from the app.",
      },
      {
        title: "Normalising judge output",
        detail:
          "CodeBox responses include compile and runtime failures. The API maps them into one verdict shape so the result screen can render per-case output consistently.",
      },
      {
        title: "One session across app and API",
        detail:
          "Tabs and the submit route both depend on the Supabase session, while the API still has to be reachable from a physical device during development.",
      },
    ],
    stack: [
      {
        label: "App",
        items: ["React Native", "Expo", "Expo Router", "TypeScript", "Zustand"],
      },
      {
        label: "Backend",
        items: ["Supabase Auth", "Postgres", "Row-level security", "Expo server route"],
      },
      { label: "Judge", items: ["CodeBox (Judge0-compatible)"] },
      { label: "Delivery", items: ["EAS Build"] },
    ],
  },
  {
    slug: "jarvis",
    title: "Jarvis — Meeting Scheduler",
    tagline: "A voice-first meeting scheduler for a university department.",
    description:
      "Talk to an ElevenLabs agent to review the department head's calendar, find free slots and schedule meetings. Students get a read-only daily view.",
    status: "Open source",
    tags: ["React Native", "Expo", "ElevenLabs", "Google Calendar"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/saumyaJha7/Meeting-Scheduler-Jarvis-Agent",
        kind: "code",
      },
    ],
    visual: {
      kind: "system",
      title: "System flow",
      nodes: [
        { label: "HOD voice", detail: "ElevenLabs real-time agent" },
        { label: "Calendar tool", detail: "Google Calendar iCal feed" },
        { label: "Local state", detail: "expo-sqlite / localStorage" },
        { label: "Student view", detail: "Read-only schedule" },
      ],
      note: "The agent checks the live calendar, proposes free slots and saves confirmed meetings as local tasks.",
    },
    overview: {
      problem:
        "Scheduling around a department head's day means checking a calendar, finding gaps and confirming details. Jarvis turns that into a conversation.",
      users:
        "The head of department, who talks to the assistant, and students, who need a read-only view of availability.",
      product:
        "A mobile app with a real-time voice session, a live calendar timeline and role-based screens for the two audiences.",
    },
    features: [
      "Real-time voice session with a live transcript and listening or speaking state.",
      "Calendar timeline built from the department head's public iCal feed, including recurring events.",
      "Automatic free-slot gaps across the working day.",
      "Calendar tool responses and spoken scheduling phrases saved as local tasks.",
      "Role-based UI: the HOD gets the assistant, students get the schedule portal.",
      "Local authentication and persistence with SQLite on native and localStorage on web.",
      "Optional Express scraper with cheerio and a Playwright fallback for JavaScript-heavy pages.",
    ],
    engineering: [
      {
        label: "Voice",
        detail:
          "The ElevenLabs React Native SDK drives the conversation. Tool responses and session state are handled in a dedicated conversation hook.",
      },
      {
        label: "Calendar",
        detail:
          "The public iCal feed is parsed into occupied events and free slots, with RRULE and EXDATE recurrence handled in the local service.",
      },
      {
        label: "Persistence",
        detail:
          "expo-sqlite on native and localStorage on web. Users, tasks and parsed events stay on the device.",
      },
      {
        label: "Interface",
        detail:
          "React Native Skia and Reanimated power the animated orb and the speaking or listening states.",
      },
      {
        label: "Service",
        detail:
          "A separate Express service exposes /health and /scrape, using axios and cheerio with a Playwright fallback.",
      },
      {
        label: "Delivery",
        detail:
          "EAS Build profiles for development, preview and production, plus a config plugin that patches an Android backgrounding crash on React Native 0.83.",
      },
    ],
    challenges: [
      {
        title: "Real-time state",
        detail:
          "Transcript, audio state and calendar tool calls have to stay in sync without blocking the interface or dropping the session.",
      },
      {
        title: "Recurring schedules",
        detail:
          "Recurring calendar events are expanded and subtracted from working hours so the free slots shown to students are accurate.",
      },
      {
        title: "Native constraints",
        detail:
          "WebRTC, Skia and SQLite require a development build, so Expo Go is not an option and native changes need a fresh prebuild.",
      },
    ],
    stack: [
      {
        label: "App",
        items: ["React Native", "Expo", "Expo Router", "TypeScript", "Skia", "Reanimated"],
      },
      { label: "Voice", items: ["ElevenLabs"] },
      { label: "Calendar and data", items: ["Google Calendar iCal", "expo-sqlite"] },
      { label: "Service", items: ["Express", "axios", "cheerio", "Playwright"] },
    ],
    note: {
      label: "Scope note",
      text: "Authentication is local and demo-oriented; the HOD account is seeded on the device.",
    },
  },
  {
    slug: "ai-study-buddy",
    title: "AI Study Buddy",
    tagline: "A study assistant grounded in your own PDFs.",
    description:
      "Upload a PDF, get a summary and a flashcard deck, then ask questions that are answered from your own material.",
    status: "Open source",
    tags: ["React Native", "Supabase", "Claude", "Express"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/saumyaJha7/AI__study_buddy",
        kind: "code",
      },
    ],
    visual: {
      kind: "phone",
      screens: [
        {
          src: "/projects/study-buddy-library.jpeg",
          alt: "AI Study Buddy library screen with a study set and a new collection action",
        },
        {
          src: "/projects/study-buddy-chat.jpeg",
          alt: "AI Study Buddy chat screen answering a question from the uploaded PDF",
        },
      ],
    },
    overview: {
      problem:
        "Study material is scattered across PDFs, and a general chatbot does not know what is inside them.",
      users: "Students revising from lecture notes, papers or textbooks.",
      product:
        "A mobile library of study sets with summaries, flashcard review and a chat that stays grounded in the processed sources.",
    },
    features: [
      "Email and password authentication with a persisted session and profile.",
      "Study-set library with create, open and delete; deleting a set also removes its stored PDFs.",
      "Private PDF upload with server-side text extraction and chunking.",
      "Markdown study summary per set, with the latest summary shown.",
      "Flashcard decks of 6, 12 or 20 cards with a flip-card review flow.",
      "Chat grounded in processed sources, plus retry for queued or failed processing.",
    ],
    engineering: [
      {
        label: "Ingestion",
        detail:
          "The app creates a pending source, uploads the PDF to a private bucket, then calls the server to extract and chunk it at 2,000 characters with 200 characters of overlap.",
      },
      {
        label: "Claiming work",
        detail:
          "The server atomically claims only pending or failed sources. A source that is already processing or ready returns 409, so duplicate work is avoided.",
      },
      {
        label: "AI",
        detail:
          "Express and the Vercel AI SDK call Claude. Summaries are stored with the model id and prompt version, and flashcard output is validated with Zod.",
      },
      {
        label: "Retrieval",
        detail:
          "Chat ranks keyword matches across source chunks, sends the top chunks with recent messages and stores source ids on the assistant response. There are no embeddings or vector search.",
      },
      {
        label: "Security",
        detail:
          "Row-level security scopes every table to the user. The service-role key and Anthropic key stay on the server, and storage paths are scoped by user id.",
      },
      {
        label: "Client",
        detail:
          "Expo Router with TanStack Query. The latest summary and decks are read per study set.",
      },
    ],
    challenges: [
      {
        title: "Long-running ingestion",
        detail:
          "PDF extraction can fail or be retried. An atomic claim plus explicit status transitions keeps the pipeline idempotent.",
      },
      {
        title: "Grounded generation",
        detail:
          "The model has to answer from the material rather than general knowledge, so the prompt is built from retrieved chunks and the source ids are persisted with the reply.",
      },
      {
        title: "Structured output",
        detail:
          "Flashcards need a stable shape. Zod validation and a deck rollback on card insert failure keep the database consistent.",
      },
    ],
    stack: [
      {
        label: "App",
        items: ["React Native", "Expo", "Expo Router", "TypeScript", "TanStack Query"],
      },
      { label: "Data", items: ["Supabase Postgres", "Row-level security", "Supabase Storage"] },
      {
        label: "Server",
        items: ["Express", "Vercel AI SDK", "Anthropic Claude", "Zod", "pdf-parse"],
      },
    ],
    note: {
      label: "Scope note",
      text: "Retrieval is keyword-based rather than embedding-based; vector search is a future improvement.",
    },
  },
  {
    slug: "debtguardian",
    title: "DebtGuardian",
    tagline: "A legal-tech platform for debt settlement and consultation.",
    description:
      "A marketing site and authenticated client and admin app for debt consultation, settlement plans and Razorpay subscriptions.",
    status: "Live",
    tags: ["Next.js", "React", "TypeScript", "Razorpay"],
    links: [
      {
        label: "Live site",
        href: "https://debt-guardian.vercel.app/",
        kind: "live",
      },
      {
        label: "GitHub",
        href: "https://github.com/saumyaJha7/debtGuardian",
        kind: "code",
      },
    ],
    visual: {
      kind: "browser",
      src: "/projects/debtguardian-live.jpeg",
      alt: "DebtGuardian landing page with the headline Trapped in Debt? We'll Fight for You Legally.",
      url: "debt-guardian.vercel.app",
    },
    overview: {
      problem:
        "People facing debt distress need a clear path to legal help without navigating an opaque process.",
      users:
        "Clients looking for consultation and settlement help, and the firm's admins managing requests.",
      product:
        "A conversion-focused landing page plus a client dashboard, an admin panel and subscription checkout.",
    },
    features: [
      "Landing page with services, process, pricing, testimonials and consultation calls to action.",
      "Login and signup with a client dashboard for requests, plan status and documents.",
      "Admin panel for leads, requests and users.",
      "Razorpay subscription checkout through a server-side order endpoint.",
      "WhatsApp and call actions for direct contact.",
    ],
    engineering: [
      {
        label: "Framework",
        detail: "Next.js 16 App Router, React 19, TypeScript and Tailwind CSS v4.",
      },
      {
        label: "Interface",
        detail:
          "Composable shadcn/ui and Base UI primitives, with Framer Motion and react-intersection-observer for section reveals.",
      },
      {
        label: "Payments",
        detail:
          "POST /api/razorpay/order creates the order on the server; the client completes checkout with Razorpay.",
      },
      {
        label: "Data",
        detail:
          "The current demo uses an in-memory mock data layer. Replacing it with a database is the next production step.",
      },
      { label: "Deployment", detail: "Vercel." },
    ],
    challenges: [
      {
        title: "Payment boundaries",
        detail:
          "Order creation stays on the server so keys are not exposed; the client only receives the checkout payload.",
      },
      {
        title: "Two audiences",
        detail:
          "The same app serves a public marketing funnel and authenticated client and admin workflows, so routing and layouts stay separate.",
      },
      {
        title: "Honest prototype scope",
        detail:
          "The mock data layer keeps the demo runnable without a database. It is explicitly a boundary to replace before production use.",
      },
    ],
    stack: [
      { label: "Web", items: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
      { label: "Interface", items: ["shadcn/ui", "Base UI", "Framer Motion"] },
      { label: "Payments", items: ["Razorpay"] },
      { label: "Hosting", items: ["Vercel"] },
    ],
  },
];

export type ArchiveProject = {
  title: string;
  description: string;
  tags: string[];
  href: string;
};

export const archiveProjects: ArchiveProject[] = [
  {
    title: "tweetTube",
    description:
      "A YouTube and Twitter style backend with JWT access and refresh tokens, video uploads, playlists, comments, likes and a creator dashboard.",
    tags: ["Node.js", "Express", "MongoDB", "Cloudinary"],
    href: "https://github.com/saumyaJha7/tweetTube",
  },
  {
    title: "NextJs Auth",
    description:
      "A Next.js authentication flow with JWT cookies, email verification, a protected profile route and logout that invalidates the refresh token.",
    tags: ["Next.js", "JWT", "MongoDB", "Nodemailer"],
    href: "https://github.com/saumyaJha7/NextJs-Auth",
  },
  {
    title: "Expense Tracker",
    description:
      "A Python command-line tool that records daily expenses in Notion and keeps a running monthly total.",
    tags: ["Python", "Notion API"],
    href: "https://github.com/saumyaJha7/Expense_Tracker_v1",
  },
];

export type Experience = {
  role: string;
  organization: string;
  period: string;
  description: string;
  focus: string[];
  links: { label: string; href: string }[];
};

export const experiences: Experience[] = [
  {
    role: "Founding Engineer",
    organization: "CampusCrafters",
    period: "Mar 2026 – Sept 2026",
    description:
      "Leading technical development and architecture for a platform that supports campus growth.",
    focus: ["Architecture", "Technical ownership"],
    links: [
      { label: "Live site", href: "https://www.campuscrafters.com/" },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/company/campuscraftersofficial/",
      },
    ],
  },
  {
    role: "Development Lead",
    organization: "AWS Student Builder Group",
    period: "Feb 2026 – Present",
    description:
      "Mentoring members and guiding cloud projects built with AWS services and best practices.",
    focus: ["AWS", "Cloud", "Mentoring"],
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/awsi2it/" },
    ],
  },
];

export type SkillGroup = {
  key: "backend" | "frontend" | "mobile" | "data" | "cloud" | "ai";
  title: string;
  description: string;
  items: string[];
  evidence?: string;
};

export const skillGroups: SkillGroup[] = [
  {
    key: "backend",
    title: "Backend & systems",
    description: "APIs, auth boundaries, data ownership and background work.",
    items: [
      "Node.js",
      "Express.js",
      "NestJS",
      "REST APIs",
      "WebSockets",
      "OpenAPI",
      "JWT",
      "OAuth 2.0",
      "RBAC",
      "Zod",
    ],
    evidence: "LeetLab judge API · AI Study Buddy ingestion · tweetTube auth",
  },
  {
    key: "frontend",
    title: "Frontend",
    description: "Product surfaces that stay fast, readable and accessible.",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Base UI",
      "Framer Motion",
    ],
    evidence: "DebtGuardian · this portfolio",
  },
  {
    key: "mobile",
    title: "Mobile",
    description: "Native-feeling apps with a shared TypeScript codebase.",
    items: [
      "React Native",
      "Expo",
      "Expo Router",
      "EAS Build",
      "expo-sqlite",
      "React Native Skia",
      "Reanimated",
    ],
    evidence: "LeetLab · Jarvis · AI Study Buddy",
  },
  {
    key: "data",
    title: "Data & storage",
    description: "Relational modelling, document stores and file storage.",
    items: [
      "PostgreSQL",
      "Supabase Postgres",
      "MongoDB",
      "Mongoose",
      "Redis",
      "Prisma",
      "SQLite",
      "Cloudinary",
    ],
    evidence: "LeetLab · AI Study Buddy · tweetTube",
  },
  {
    key: "cloud",
    title: "Cloud & DevOps",
    description: "Build, ship and keep production systems observable.",
    items: [
      "AWS",
      "Docker",
      "Linux",
      "Git",
      "GitHub Actions",
      "CI/CD",
      "Nginx",
      "BullMQ",
      "Sentry",
      "Jest",
      "Playwright",
      "Vercel",
    ],
    evidence: "AWS Student Builder Group · project delivery workflows",
  },
  {
    key: "ai",
    title: "AI & generative AI",
    description: "LLM features that are grounded, validated and useful.",
    items: [
      "LLMs",
      "Anthropic Claude",
      "Vercel AI SDK",
      "ElevenLabs",
      "Prompt design",
      "Grounded retrieval",
      "Structured output",
    ],
    evidence: "AI Study Buddy · Jarvis",
  },
];

export type EngineeringConcept = {
  title: string;
  description: string;
};

export const engineeringConcepts: EngineeringConcept[] = [
  {
    title: "API design",
    description: "Typed request and response shapes, explicit error states and predictable routes.",
  },
  {
    title: "Auth & authorization",
    description: "JWT access and refresh tokens, OAuth sign-in, row-level security and role-scoped access.",
  },
  {
    title: "Data modelling",
    description: "Relational schemas with ownership enforced at the row level and derived fields where possible.",
  },
  {
    title: "Background processing",
    description: "Claim-and-process pipelines with status transitions, retries and duplicate-work guards.",
  },
  {
    title: "Testing & delivery",
    description: "Type checks, linting, Jest and Playwright, GitHub Actions and EAS or Vercel builds.",
  },
  {
    title: "Observability",
    description: "Health endpoints, structured server errors and Sentry for production visibility.",
  },
];
