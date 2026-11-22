# Saumya Jha — Portfolio

A dark, amber-accented single-page portfolio built with Next.js 16, React 19 and Tailwind CSS 4. It presents backend-first software engineering work, selected projects, experience, technical expertise, writing and contact details.

## About

<<<<<<< HEAD
Saumya Jha — software engineer focused on backend systems, full-stack products, mobile apps, cloud infrastructure and AI-powered tools. Open to software engineering internships and full-time roles.
=======
Saumya Jha — 3rd Year BE IT student and Mobile App Developer , backend engineer, working on scalable systems, GenAI, cloud, and DevOps. Open to opportunities.
>>>>>>> 7713320eee01f497fb26fd63be9e79bccfc1aa82

- Portfolio: [saumyajha.xyz](https://saumyajha.xyz/)
- GitHub: [@saumyaJha7](https://github.com/saumyaJha7)
- LinkedIn: [jhasaumya](https://www.linkedin.com/in/jhasaumya/)
- Email: saumyajha.error@gmail.com

## Sections

- **Hero** — positioning, availability indicator, rotating focus areas, project/resume/contact actions and social links.
- **Selected projects** — LeetLab, Jarvis (Meeting Scheduler), AI Study Buddy and DebtGuardian, each with real screenshots or a factual system flow, links and expandable engineering details (overview, features, implementation, tradeoffs and stack). A compact archive keeps tweetTube, NextJs Auth and Expense Tracker.
- **Experience and leadership** — CampusCrafters and AWS Student Builder Group, with roles, dates, focus areas and links.
- **Technical expertise** — six domain groups with project evidence, plus engineering concepts.
- **Writing** — real Medium explainers, with a full `/blog` index.
- **About** — backend-first narrative, working principles and current focus.
- **Contact** — email, copy-to-clipboard action, LinkedIn, GitHub, X and resume.

The former Books section and its assets have been removed.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Styling:** Tailwind CSS 4, tw-animate-css, shadcn/ui (Base UI + Radix)
- **Animation:** Motion (with reduced-motion support)
- **Fonts:** Manrope, Montserrat, Geist Mono (via `@fontsource-variable`)
- **Icons:** Lucide
- **Analytics:** `@vercel/analytics`
- **Language:** TypeScript 5

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run start` — start the production server
- `npm run lint` — run ESLint

## Project Structure

```
src/
  app/                 # App Router: home, /projects, /blog, metadata routes
  components/          # Page sections and shared UI
  components/ui/       # Reusable primitives (button, highlight, layout-text-flip, ...)
  lib/content.ts       # Single source of truth for portfolio content
public/
  projects/            # Real project screenshots
  chaiui/              # Decorative background asset
```

## Notes

- The site is dark-only by design; there is no active theme switcher.
- `site.resumeUrl` in `src/lib/content.ts` points to LinkedIn until a resume PDF is added. Replace it with `/resume.pdf` or a hosted URL when ready.
- Project facts and scope notes come from the public repositories; demo limitations are stated explicitly rather than hidden.

## Deployment

Deployed on Vercel. See the [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for details.

---

*Building, experimenting, and understanding systems one layer at a time.*
