# SaumyaOS verification

Local review on 25 December 2026 with Node 22.14 and Next 16.2.3. The existing site and its Vercel settings were left in place.

## Reference and content review

Inspected [Saumya's existing portfolio](https://www.saumyajha.xyz/), [Somraj's desktop](https://somrajxportfolio.vercel.app/) and [Saurabh's desktop](https://saurabh-kushwaha.vercel.app/) in the browser alongside the supplied screenshots. The [implementation plan](implementation.md) records design choices, project sources and discrepancies.

The download matches the December 17 Frigga résumé byte for byte. Its SHA-256 is `1CA9E429E1277DCDD9506011E44EEEE1F221FF34671238B6087A41785CD94BF3`. The PDF and its preview contain the supplied phone number. Review them before publishing. The second résumé contributed additional leadership and competition details. Existing project links, both Medium articles and the older project archive remain available.

## Production preview

![SaumyaOS desktop with four featured project folders and five dock apps](desktop.jpg)

<img src="mobile.jpg" alt="Ask Me at 390 pixels wide with seven local questions, message input and dock" width="300">

## Results

| Check | Observed result |
| --- | --- |
| Logic | `npm test` passed 27 tests covering window state and bounds, content, URLs, commands, FAQ matching, history, roles, throttling, stream parsing and cancellation. |
| HTTP | `npm run test:api` passed the function trace assertion and 18 requests against isolated production servers. A test provider simulates missing or invalid credentials, malformed messages, oversized input, wrong origin, unsupported content type, provider errors, throttling, a broken stream, follow-up ordering and an unresponsive upstream. |
| Deadline | An initial simulated provider stall exceeded the budget. An explicit timer now bounds the initial response even if cancellation is ignored. Repeated HTTP tests returned 504 after 24 seconds. A separate mid-stream abort test verified upstream cancellation and a safe error record. |
| Build | ESLint, TypeScript, production build and Git whitespace checks passed. Next generated all 17 static entries. The dynamic endpoint is `/api/ask-me`. |
| Discoverability | Verified expected content and canonical URLs in generated HTML for About, Writings, Resume, Work and the four case studies with scripts excluded. |
| Client assets | No literal key, key variable name or private prompt marker found across 19 production browser JavaScript files. The 11 external scripts referenced in the home HTML totalled 209,623 bytes when individually gzipped. The wallpaper is 3,785 bytes. These are file sizes, not measured network transfer or Web Vitals. |

### Single-project Vercel check during initial implementation

An isolated local build using `@vercel/next` 43.0.1 produced a Node 22 function for Ask Me with streaming enabled and a 30-second budget. The project uses a static server import of the curated knowledge. The production Next.js file trace includes the generated chunk carrying that data.

The adapter's initial Windows-only simulation missed App Router traces because its lookup used backslashes against forward-slash keys. In the temporary test harness, matching the same keys across separators allowed the adapter to consume the emitted Next.js traces. Inspected the resulting function ZIP and found the knowledge-bearing chunk and no environment file. No adapter patch or extra build dependency ships with this project. Use the existing project's normal source deployment. Avoid uploading a prebuilt Windows artifact.

There was no remote deployment or change to project settings. Hosted streaming, custom domain routing and remote environment values still require verification after an authorized release. See the [deployment checklist](../README.md#verify-and-deploy).

### Browser journeys

- Opened the four case studies, About Me, both article entries, résumé view and contact card. Checked copy feedback, window focus and stacking, drag and resize, maximize, minimize, restore and close. Tested Spotlight filtering and Enter to open Jarvis.
- Checked Safari's embedded example.com, history and external fallback. Confirmed terminal autocomplete, history, unknown-command handling, skills and neofetch. A history issue found during testing was corrected and retested.
- Checked a static question and dynamic follow-up referencing the first project, switching apps, restoring a minimized chat, closing mid-answer, reopening and reloading. The FAQ branch returns before any provider request. Chat state remained local to the mounted window.
- Inspected desktop and phone layouts, including a short 375 × 398 viewport. Checked document width at 320, 390, 768 and 1920 CSS pixels. No page-level horizontal overflow appeared at those sizes. These were browser viewports. Physical soft keyboards, native Safari, assistive technology and a full accessibility audit remain unverified.

### Conversational answers and factual review

The assistant uses the [GitHub evidence register](ask-me-sources.md), with 63 implementation notes across eight repositories plus source links and professional facts. For custom questions Groq writes original prose, with private IDs for supporting evidence. The server checks the draft against its scoped records and requires a second Groq call to approve the reply against cited evidence. The browser receives the original answer only after review. The seven local FAQ answers remain independent of Groq.

Tests cover preserving novel wording and paragraph breaks, blocking invented sources and numbers, rejecting deceptive claims with real citations, project isolation, forged history, invalid verdicts and preventing any text reaching the browser before approval. The production HTTP fixture verifies the compiled knowledge trace, original prose, correct turn order and rejection of unsupported drafts. A failing review call results in a safe error after the stream has opened. The Vercel adapter inspection above was performed on the original portfolio build. There has been no remote release.

Live tests use the same Groq model for both passes. This does not provide an independent factual guarantee. During testing both passes missed wording that incorrectly implied row policies also protected a column, that code snippets were the only visible field, that client permissions applied to all database roles, and that five delivery attempts meant five retries. One reply even claimed that no test data reached the client after describing the returned output. The LeetLab access and disclosure records must now be cited together for access answers, with inputs and expected and actual outputs explicitly covered. The reviewed records and instructions were clarified, and regression tests cover those phrasings. Similar mistakes in other wording remain possible. Conservative checks can also reject a valid paraphrase.

During live testing against the local production endpoint, a technical LeetLab question received an explanation of the anonymous and authenticated client grants and the per-case results. A Cron Job Monitor follow-up correctly distinguished one initial attempt from four retries. A one-sentence Jarvis follow-up explained why students cannot move meetings. A request for the undocumented daily user count received an uncertainty response. These are sampled results, not an accuracy benchmark.

No shared rate-limit store was introduced. Quotas apply per warm process. A custom reply can incur two provider calls. Cross-origin sites may block Safari frames. Closing Ask Me clears this app's in-memory session and does not control provider retention.
