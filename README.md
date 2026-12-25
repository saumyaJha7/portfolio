# SaumyaOS

Saumya Jha’s interactive software engineering portfolio. The public domain remains [saumyajha.xyz](https://saumyajha.xyz/). The desktop, indexable pages, PDF and streaming assistant run in **one Next.js project on Vercel**.

## Explore

- Select a folder or Projects to open Finder. About Me includes employment, leadership and education. Writings links to Medium. More projects includes Cron Job Monitor and the earlier archive.
- Select Resume to preview, open or download the original PDF. Contacts has email, copy and four professional profiles.
- Safari opens web addresses and Google queries. It offers a new tab for restricted sites. Embedded pages have an opaque sandboxed origin with scripts only. Logins, storage, forms and popups may fail. The address and external link track destinations entered in the toolbar. A cross-origin frame cannot reliably report its own navigation or embedding failure.
- In Terminal try `help`, `skills backend`, `projects` or `neofetch`. Use Tab for unique completions and arrow keys for history. Only registered local commands run.
- Ask Me answers seven common questions locally and streams custom replies from Groq. Switching apps and minimizing retain state. Closing, refreshing or leaving the tab clears in-memory conversation state.
- Press `/` outside an input to search. Use arrows, Enter and Escape. Red closes a window, yellow minimizes it and green toggles its size. Select its dock icon to restore it. On phones the foreground app fills the available space.

## Run locally

Use Node.js 22.14+ and npm. The tests use Node’s TypeScript stripping. Install the lockfile with `npm ci`, then run `npm run dev` and open [localhost:3000](http://localhost:3000). If a local environment file already exists, keep it. Otherwise copy `.env.example` to `.env.local` and provide values for custom AI replies.

| Server variable | Value |
| --- | --- |
| `GROQ_API_KEY` | Private Groq key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` for the tested configuration |

Never prefix these with `NEXT_PUBLIC_`. The site and all suggested answers work without credentials. Restart the server after changing variables. Other models may have different reasoning controls.

## Architecture

Next.js 16.2.3 App Router, React 19, strict TypeScript, Tailwind CSS 4, CSS container queries, local Manrope and Geist Mono, Lucide and Vercel Analytics. The wallpaper, folders and dock artwork are original SVGs.

- `src/desktop/registry.ts` defines the ordered dock, window reducer, bounds and Finder paths. `desktop.tsx` owns navigation and active windows. `window.tsx` handles pointer capture, window controls and app error isolation. Hidden windows stay mounted. Closed windows unmount.
- Finder renders on direct page loads. The other apps and Spotlight load on demand. `/about`, `/blog`, `/resume`, `/projects` and `/projects/[slug]` have static HTML, canonical metadata and sitemap entries. Previous section hashes open the corresponding app. The main layout provides Person JSON-LD and retains conditional Vercel Analytics.
- Maintain public project records, links, experience and skills in `src/lib/content.ts`. Profile, study topics and articles live in `src/lib/profile.ts`. Update the related case study, knowledge and FAQ together when facts change.
- The single-page résumé is served from `public/Saumya-Jha-Resume.pdf`. Its unchanged content includes a phone number. To replace it later, also render a matching first-page preview at `public/resume-preview.webp` and review any changed facts. The public contact card and assistant use email.
- Source decisions, verification results and constraints are in [the implementation plan](docs/implementation.md) and [verification notes](docs/verification.md).

## Ask Me

Add or edit stable IDs, question labels, concise answers and optional exact aliases in `src/lib/faq.ts`. Button selection resolves the chosen entry directly. Typed matches ignore case, whitespace and trailing punctuation. Both message roles enter the same conversation. Other questions use same-origin `POST /api/ask-me`.

`src/server/knowledge.ts` assembles a stable system prefix from public facts and curated implementation notes once when the server module loads. Check project READMEs and source before updating it. There is no runtime PDF processing, scraping, external lookup, database or tool calling. The server owns the prompt. Previous messages are untrusted context. The assistant can still make factual mistakes.

The Node Route Handler checks origins, JSON size (24,000 bytes including streamed bodies), exact alternating roles and content limits. The UI holds 20 questions, sending at most five prior pairs and the new question. Questions are limited to 600 characters, answers to 3,200 characters and generation to 650 tokens. The [Groq Chat Completions API](https://console.groq.com/docs/api-reference) uses low [reasoning effort](https://console.groq.com/docs/reasoning) with reasoning output disabled. Only answer text and completion or failure signals reach the UI as newline-delimited JSON. Requests time out after 24 seconds with a 30-second function budget. Closing the app aborts the client request. Disconnect propagation depends on the host.

Each warm process allows 10 validated requests per minute per Vercel client IP and a bounded total. Local development shares a bucket. This is a best-effort guard. Instances do not share counters and cold starts reset them. Review provider spend limits and [Groq data controls](https://console.groq.com/docs/your-data) before public use. Clearing this app’s memory does not change provider retention. Custom messages and recent turns go to Groq. The app does not persist or log conversations.

## Verify and deploy

1. Run `npm test`, `npm run lint` and `npx tsc --noEmit`.
2. Run `npm run build`. Use `npm run test:api` with port 3268 free for local production-server checks. This uses test-only credentials and a stub, including a 24-second timeout case.
3. Use `npm start` for production-mode browser checks. Verify direct routes, back navigation, clipboard, virtual keyboards and the three window controls. A live custom question consumes Groq quota.
4. In the **existing** Vercel project, confirm both server variables under Settings → Environment Variables for Production and any Preview environments that need live chat. Keep the current domain, repository connection and Next.js preset. Use the normal Git deployment workflow when ready. No separate API origin, custom rewrites, Express server, database or extra hosting is needed.
5. After an authorized deployment, verify a streamed response, the PDF and social previews at the custom domain. The [Vercel streaming guide](https://vercel.com/docs/functions/streaming-functions) describes the Web Streams integration.
