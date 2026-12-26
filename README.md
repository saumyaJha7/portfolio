# SaumyaOS

Saumya Jha’s software engineering portfolio is a macOS-inspired desktop built with Next.js, React and TypeScript. Open a project folder to read a case study, explore skills in Terminal, or ask a question about the engineering behind a project.

**[Open the portfolio](https://www.saumyajha.xyz/)** · [Projects](https://www.saumyajha.xyz/projects) · [About](https://www.saumyajha.xyz/about) · [Résumé](https://www.saumyajha.xyz/resume) · [Writings](https://www.saumyajha.xyz/blog)

[![SaumyaOS desktop with four project folders, a menu bar and the five-app Dock](docs/desktop.jpg)](https://www.saumyajha.xyz/)

[Mobile preview](docs/mobile.jpg) · [Window animation recording](docs/window-motion.webm) · [Run locally](#run-locally) · [Deploy on Vercel](#deploy-on-vercel)

## Explore the desktop

| App | Try it |
| --- | --- |
| **Finder** | Open LeetLab, Jarvis, AI Study Buddy or DebtGuardian. Expand **More projects** under Work for the archive. The sidebar also links to About Me, Writings and Resume. |
| **Safari** | Enter a URL or search with Google. Choose **Open in New Tab** if a site blocks previews or requires sign-in. |
| **Contacts** | Copy Saumya’s email address, start a message or visit a professional profile. |
| **Terminal** | Try `help`, `skills backend`, `projects` or `neofetch`. Use Tab for completion and the arrow keys for history. Only registered local commands run. |
| **Ask Me** | Choose a suggested question or type a follow-up such as “How does LeetLab handle hidden test cases?” |

Press **/** outside a text field to open Spotlight. Use the arrow keys to move through results, Enter to open one and Escape to dismiss search.

On desktop, drag a title bar to move a window or its lower-right corner to resize it. The **green** control toggles maximized mode. **Yellow** minimizes the window and preserves its state. Select the Dock icon to restore it. **Red** closes the app and clears its session, including any Ask Me conversation. On compact screens, the foreground app fills the available space.

## Window motion

Try minimizing Finder, then select its Dock icon before the animation finishes. The **Genie effect** reverses from its current position. A ring marks a minimized app, a white dot marks the active app and a dark dot marks a background app.

- **Minimize and restore** use a temporary canvas. The window bends toward the measured Dock icon over 450 ms. Adjacent rows share a draw call where the curve allows it.
- **Close** shrinks the window to 94% and fades it out over 175 ms. The Dock pauses magnification until the exit finishes. A cached desktop wallpaper avoids repeatedly rendering SVG blur filters behind the window.
- **Fallbacks** use a simpler transform on compact screens, for embedded web pages or when a snapshot is unavailable. The system’s reduced-motion setting skips window animations, launch bounce and Dock magnification.

[See the Genie mid-animation](docs/window-after.png) · [Implementation and tuning](docs/window-motion.md)

## Run locally

Use Node.js 22.14+ and npm. The test suite uses Node’s built-in TypeScript stripping.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The desktop and seven suggested answers work without credentials.

### Enable custom answers

If you already have a local environment file, add any missing values there. Otherwise, copy [`.env.example`](.env.example) to `.env.local`. Restart the development server after editing it.

| Server variable | Value |
| --- | --- |
| `GROQ_API_KEY` | Private Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` is the tested model. Other models may support different reasoning options. |

Keep both variables server-side. Never commit credentials or use a `NEXT_PUBLIC_` prefix. To test the connection, type a question outside the suggested list. Suggested questions and their exact aliases bypass Groq.

## How Ask Me works

Suggested questions resolve locally using [the FAQ](src/lib/faq.ts). Typed matches ignore case, extra whitespace and trailing punctuation. For everything else, the browser sends a same-origin `POST /api/ask-me` to a [Next.js Route Handler](src/app/api/ask-me/route.ts).

1. **Select evidence.** The [knowledge base](src/server/knowledge.ts) combines profile facts with 63 [reviewed statements](src/server/projects.ts) from eight project repositories. The records ship with the function. [Selection](src/server/selection.ts) narrows the records for named projects and supports comparisons. Earlier messages help resolve follow-ups. Professional claims must come from the records.
2. **Write a reply.** Groq generates a conversational draft and identifies the records supporting it. The draft and source IDs stay on the server during review.
3. **Check the claims.** [Grounding checks](src/server/grounding.ts) validate source IDs, numbers, links, email addresses and known technical overstatements. A second model call reviews the draft against the cited records without the conversation history.
4. **Stream the result.** After approval, the server streams the original wording as newline-delimited JSON (NDJSON). A rejected or malformed draft gets an uncertainty response. If the request fails, the UI keeps the question available to retry.

Review adds latency and can still miss an incorrect inference or reject a valid paraphrase. The [source register](docs/ask-me-sources.md) tracks repository revisions, conflicting claims and maintenance steps. The function needs no runtime scraping, PDF parsing or database.

<details>
<summary>Request limits, privacy and provider usage</summary>

- A session holds up to 20 questions. Each custom request sends at most five earlier question–answer pairs and the new question. The handler validates origin headers, alternating roles and a 24,000-byte body limit. Questions and replies are capped at 600 and 3,200 characters respectively.
- Each custom question can use two [Groq requests](https://console.groq.com/docs/api-reference). Draft and review have budgets of 800 and 600 completion tokens. Both use low [reasoning effort](https://console.groq.com/docs/reasoning) and share a 24-second deadline within a 30-second function budget.
- Each warm function instance allows up to 10 validated requests per minute per client IP, with an overall cap. Local development shares one bucket. Counters reset on cold starts and are independent across instances.
- Closing Ask Me aborts the client request. Cancellation upstream depends on the host. Switching apps or minimizing preserves the conversation. Closing the window or reloading clears it from app memory.
- The app does not persist or log conversations. Custom questions and recent turns go to Groq. Check [Groq data controls](https://console.groq.com/docs/your-data) and provider spending limits before public use.

</details>

## Maintain the portfolio

The project uses the Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 4, local Manrope and Geist Mono fonts, Lucide and Vercel Analytics.

| Area | Where to edit |
| --- | --- |
| Projects, links, experience and skills | [Content](src/lib/content.ts) and [profile](src/lib/profile.ts). Update the related case study, knowledge records and FAQ together. |
| Desktop and navigation | [App registry and window reducer](src/desktop/registry.ts), [desktop](src/desktop/desktop.tsx) and [window controls](src/desktop/window.tsx) |
| Animation | [Timing and geometry](src/desktop/motion.ts), [window lifecycle](src/desktop/use-window-motion.ts), [Genie renderer](src/desktop/genie.ts), [Dock](src/desktop/use-dock.ts) and [wallpaper](src/desktop/wallpaper.tsx) |
| Résumé | Replace the [PDF](public/Saumya-Jha-Resume.pdf) and regenerate the [first-page preview](public/resume-preview.webp). The PDF includes a phone number. Contacts and Ask Me use email. |

Finder renders on direct visits to `/about`, `/blog`, `/resume`, `/projects` and `/projects/[slug]`. These routes have static HTML, canonical metadata and sitemap entries. The other apps and Spotlight load on demand.

Safari previews run in a sandboxed iframe with scripts enabled. Forms, storage, popups and sign-in may fail. The address bar tracks the URL entered by the visitor because the app cannot reliably read navigation inside a cross-origin frame.

## Verify changes

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build
npm run test:api
npm start
```

Build before running the API suite. It checks the function bundle and runs a production server on port 3268 with a stubbed provider, including a 24-second timeout case. Keep that port free. Use `npm start` for a separate production-mode browser check.

For motion changes, test all five apps. Minimize and restore a window with text entered, reverse a minimize in progress, then close immediately after restoring. Check for a flash, a leftover canvas or lost input. Repeat with reduced motion enabled and at a phone viewport.

**Browser coverage.** The [window performance update](https://github.com/saumyaJha7/portfolio/commit/15247509e5da7c44f771b99e94101caa1dd0cc24) was checked on the live site in headless Chromium, Firefox and WebKit on Windows. All five apps preserved state on restore and closed without reappearing. Some uneven frame intervals remained. Native Safari on macOS and iOS still needs separate verification.

## Deploy on Vercel

The desktop, static routes, résumé and streaming API share **one Vercel project**. Keep the existing Git connection, Next.js preset and custom domains. No separate backend, database, API origin or custom rewrites are required.

1. Set `GROQ_API_KEY` and `GROQ_MODEL` under **Settings → Environment Variables** for Production and any Preview environments that need custom answers. Paste each value alone, without quotes, the variable name or a `Bearer` prefix.
2. Deploy through the existing `main` branch integration. Redeploy after changing environment variables.
3. Check the production commit and domain aliases, then verify direct project links, the PDF, social previews and a typed question on [saumyajha.xyz](https://saumyajha.xyz/). A live custom question consumes Groq quota.

### Troubleshoot custom answers

Search Vercel runtime logs for `[ask-me]`. The browser shows a generic error. Logs identify the failing stage and omit credentials, visitor messages and provider response bodies.

| Signal | What to check |
| --- | --- |
| Route returns `503` | Both variables are present in the deployed environment. |
| Upstream `401` | The Groq key is valid and has no extra prefix. |
| Upstream `400` or `404` | The model ID and supported reasoning options match the request. |
| `429` | Check the local rate limit and Groq quota. |
| Timeout | Check whether drafting or review exceeded the shared deadline. |

[Implementation plan](docs/implementation.md) · [Verification notes](docs/verification.md) · [Vercel streaming guide](https://vercel.com/docs/functions/streaming-functions)
