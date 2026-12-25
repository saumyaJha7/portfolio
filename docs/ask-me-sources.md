# Ask Me evidence register

Reviewed on 25 December 2026. The eight repositories below are the projects linked from the portfolio. Each link points at a specific GitHub revision. At least one implementation file per project was also compared to the default branch. This was a source review, not a deployment audit of the individual projects.

Professional information comes from the supplied résumés and the existing portfolio. Employment metrics stay attached to CampusCrafters. Student leadership is distinct from employment. A listed skill or a personal interest cannot be used to infer which library a project runs.

## Updating the assistant

1. Check the source at a specific revision. Prefer implementation and migrations for behavior. Use decision records for motivation. Keep a README-only claim qualified and avoid inferred usage, scale or results.
2. Update the matching group in [projects.ts](../src/server/projects.ts). Each statement must name its subject and carry its own scope or caveat. Never copy raw repository text, prompts, secrets, contact data from sample accounts or private configuration.
3. Update [profile facts](../src/server/knowledge.ts), [portfolio content](../src/lib/content.ts) and [local FAQs](../src/lib/faq.ts) when the same fact appears there. Keep the writing instructions and evidence filters in [selection.ts](../src/server/selection.ts). Review [grounding.ts](../src/server/grounding.ts) for any checks that depend on changed facts. Add a regression test for any new distinction.
4. Refresh this register and run the checks in the [README](../README.md#verify-and-deploy). Test a correct premise, an incorrect one, a comparison, a question with missing evidence and a follow-up. Recheck the actual live responses when credentials are available.

No repository is read by a visitor request. Changes require review and a new build.

## LeetLab

The SQL migration replaces broad table privileges with selected columns. Profile and submission ownership have their own row policies. The judge response contains the input and outputs, and the route attempts one history insert for the whole submission. The résumé’s example count is not a global limit.

- [src/app/api/submit+api.ts](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/src/app/api/submit+api.ts)
- [src/lib/judge.ts](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/src/lib/judge.ts)
- [supabase/migrations/20260929173248_hide_test_cases_properly.sql](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/supabase/migrations/20260929173248_hide_test_cases_properly.sql)
- [supabase/migrations/20260926000000_profiles_rls.sql](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/supabase/migrations/20260926000000_profiles_rls.sql)
- [supabase/migrations/20261002000001_replace_submissions.sql](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/supabase/migrations/20261002000001_replace_submissions.sql)
- [README.md](https://github.com/saumyaJha7/LeetLab/blob/ab033840bf870e71dadc271b1465991ff574fef6/README.md)

## Meeting-Scheduler-Jarvis-Agent

Separate the feed, local schedule, agent tool events and external writes. Treat the optional scraper as README-only. Its listed backend file was unavailable at this revision. Exclude seeded account values and feed addresses.

- [src/services/db.ts](https://github.com/saumyaJha7/Meeting-Scheduler-Jarvis-Agent/blob/6a3ee2732ad2604d4e69af228edd9e39fd19355b/src/services/db.ts)
- [src/hooks/use-jarvis-conversation.ts](https://github.com/saumyaJha7/Meeting-Scheduler-Jarvis-Agent/blob/6a3ee2732ad2604d4e69af228edd9e39fd19355b/src/hooks/use-jarvis-conversation.ts)
- [README.md](https://github.com/saumyaJha7/Meeting-Scheduler-Jarvis-Agent/blob/6a3ee2732ad2604d4e69af228edd9e39fd19355b/README.md)

## AI-study-buddy

Use code for the candidate limit, fallback, keyword scoring and message history. The API accepts a wider range of card counts than the interface presets. Never associate this project's nine-table policy with LeetLab.

- [server/src/services/ingest.ts](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/server/src/services/ingest.ts)
- [server/src/services/rag.ts](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/server/src/services/rag.ts)
- [server/src/lib/text-search.ts](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/server/src/lib/text-search.ts)
- [server/src/routes/chat.ts](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/server/src/routes/chat.ts)
- [server/src/routes/flashcards.ts](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/server/src/routes/flashcards.ts)
- [README.md](https://github.com/saumyaJha7/AI-study-buddy/blob/4087202fb7db88f65e069a042a1bcbaa5befb6d9/README.md)

## debtGuardian

The README says in-memory mock data. The implementation persists mock records in browser localStorage. The dashboard opens checkout directly and updates mock state. A separate order endpoint exists. The dashboard code does not demonstrate server-verified recurring billing.

- [src/lib/mockDb.ts](https://github.com/saumyaJha7/debtGuardian/blob/174891824c08775a8bec62ecbb986be0ddd1b963/src/lib/mockDb.ts)
- [src/app/dashboard/page.tsx](https://github.com/saumyaJha7/debtGuardian/blob/174891824c08775a8bec62ecbb986be0ddd1b963/src/app/dashboard/page.tsx)
- [src/app/api/razorpay/order/route.ts](https://github.com/saumyaJha7/debtGuardian/blob/174891824c08775a8bec62ecbb986be0ddd1b963/src/app/api/razorpay/order/route.ts)
- [README.md](https://github.com/saumyaJha7/debtGuardian/blob/174891824c08775a8bec62ecbb986be0ddd1b963/README.md)

## Cron-Job-Monitor

Use the implementation for strict deadline comparison and the accepted decision records for rationale. Separate observations, planned improvements and failure modes. Single-process coordination and Redis retries have explicit limitations.

- [backend/src/workers/monitor.worker.ts](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/backend/src/workers/monitor.worker.ts)
- [docs/decisions/ADR-003-transition-time.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/docs/decisions/ADR-003-transition-time.md)
- [docs/decisions/ADR-010-notification-queue.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/docs/decisions/ADR-010-notification-queue.md)
- [docs/decisions/ADR-013-hosting.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/docs/decisions/ADR-013-hosting.md)
- [docs/decisions/ADR-014-runtime.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/docs/decisions/ADR-014-runtime.md)
- [docs/decisions/ADR-015-managed-data.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/docs/decisions/ADR-015-managed-data.md)
- [README.md](https://github.com/saumyaJha7/Cron-Job-Monitor/blob/6c3fe8257f93b0ba9c1a47e481ee384c1d09119f/README.md)

## tweetTube

The reviewed video and dashboard controllers have unfinished handlers. Avoid claiming a complete creator analytics dashboard, a deployed frontend or streaming infrastructure.

- [src/app.js](https://github.com/saumyaJha7/tweetTube/blob/17c3524d623e2d5bca57b7d3f1025f1d70e7cc60/src/app.js)
- [src/controllers/video.controller.js](https://github.com/saumyaJha7/tweetTube/blob/17c3524d623e2d5bca57b7d3f1025f1d70e7cc60/src/controllers/video.controller.js)
- [src/controllers/user.controller.js](https://github.com/saumyaJha7/tweetTube/blob/17c3524d623e2d5bca57b7d3f1025f1d70e7cc60/src/controllers/user.controller.js)
- [src/controllers/playlist.controller.js](https://github.com/saumyaJha7/tweetTube/blob/17c3524d623e2d5bca57b7d3f1025f1d70e7cc60/src/controllers/playlist.controller.js)
- [src/controllers/dashboard.controller.js](https://github.com/saumyaJha7/tweetTube/blob/17c3524d623e2d5bca57b7d3f1025f1d70e7cc60/src/controllers/dashboard.controller.js)

## NextJs-Auth

Login and logout establish cookie handling and stored refresh-token removal. The README describes email verification and profile protection. Avoid assuming a refresh rotation policy or production use.

- [src/app/api/auth/login/route.ts](https://github.com/saumyaJha7/NextJs-Auth/blob/c758b6bbe494d30be6eae9e9bf77197af4de217c/src/app/api/auth/login/route.ts)
- [src/app/api/auth/logout/route.ts](https://github.com/saumyaJha7/NextJs-Auth/blob/c758b6bbe494d30be6eae9e9bf77197af4de217c/src/app/api/auth/logout/route.ts)
- [README.md](https://github.com/saumyaJha7/NextJs-Auth/blob/c758b6bbe494d30be6eae9e9bf77197af4de217c/README.md)

## Expense_Tracker_v1

The script makes separate Notion requests. Deletion searches the month by note, archives the first result and updates the running total. No atomicity guarantee.

- [notionScript.py](https://github.com/saumyaJha7/Expense_Tracker_v1/blob/eb8ab41c1836229cb6fefb8a665f2b9982a200b2/notionScript.py)
- [README.md](https://github.com/saumyaJha7/Expense_Tracker_v1/blob/eb8ab41c1836229cb6fefb8a665f2b9982a200b2/README.md)
