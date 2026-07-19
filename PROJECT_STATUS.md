# Budget Buddy Project Status

Inspection date: 2026-07-20

## Product goal

Budget Buddy is an AI-powered personal budgeting application that helps users track income, expenses, budgets, savings patterns, and AI-assisted money insights.

The product should feel like a friendly finance coach, while clearly avoiding licensed financial-adviser claims.

## Current status

Budget Buddy is now a working local MVP frontend with Supabase foundations and an optional OpenAI insight path.

The app can:

- Show a branded dashboard shell
- Track transactions locally
- Add, edit, delete, search, filter, and sort transactions
- Import transactions from CSV
- Track budget categories locally
- Track savings goals locally
- Persist local demo data in the browser
- Calculate dashboard totals from transaction data
- Show charts for spending, income vs expenses, trends, and budget progress
- Generate rule-based insight cards from transactions and budgets
- Call an optional Supabase Edge Function for OpenAI-generated insight summaries
- Scaffold Supabase auth, profile sync, transaction sync, budget sync, savings goal sync, database tables, and RLS policies

## Current technology stack

- Frontend: React, Vite, JavaScript
- Styling: Tailwind CSS
- Auth/database foundation: Supabase
- Charts: Recharts
- CSV parsing: Papa Parse
- AI integration path: Supabase Edge Function calling OpenAI Responses API
- Validation: ESLint and Vite production build

## Completed MVP features

- Budget Buddy branding and responsive app shell
- Dashboard, Transactions, Budgets, Insights, and Account pages
- Supabase auth foundation with session status and sign out
- Protected-feature prompts for signed-out users
- Account profile section and profile preference sync
- Supabase schema with user-owned tables and Row Level Security
- Transaction form
- Transaction edit and delete actions
- Transaction search, filters, and sorting
- CSV transaction import
- Budget category add/update controls
- Local budget and transaction persistence
- Dashboard summary calculations
- Financial charts
- Rule-based insight engine
- Optional OpenAI insight Edge Function
- Savings goals page with local progress tracking
- Supabase sync for savings goals (fetch/create/delete, RLS-scoped `savings_goals` table)
- Public README rewritten for the actual project

## Not done yet

- Production deployment
- Full browser QA
- Dedicated automated tests
- Stronger loading, empty, and error states across every sync action
- Supabase Edge Function deployment verification
- Chart code-splitting to reduce bundle size
- More complete responsive polish

## Security model

- Supabase Row Level Security policies scope rows to `auth.uid()`.
- Frontend code uses only publishable Supabase configuration.
- OpenAI calls are routed through a Supabase Edge Function so the API key remains server-side.
- AI is used for explanation and coaching only; financial calculations remain deterministic app logic.
- `.env.local` and real secrets should never be committed.

## Validation status

Most recent validation:

- `npm run lint` passed (2026-07-20)
- `npm run build` last confirmed passing 2026-07-19; not re-verified today due to a sandbox-specific native module issue (Vite/rolldown binary mismatch) unrelated to app code

Known warning:

- The production bundle is currently larger than 500 kB because charting dependencies are bundled into the main app. This is not a build failure. A future optimization can code-split the Insights page.

## Git status summary

Working on branch `feature/savings-goals-supabase-sync`, ahead of `origin/main`. Latest commits: Supabase sync for savings goals, and a line-ending normalization commit. Not yet merged into `main` or pushed.

Other local branches present: `codex/savings-goals-sync`, `codex/subscription-reminders`, `backup/before-squash-b1ad09d`.

## Recommended next tasks

1. Open a pull request for `feature/savings-goals-supabase-sync` into `main` and merge.
2. Apply the updated `supabase/schema.sql` (new `savings_goals` table) to the live Supabase project.
3. Improve loading and error states around Supabase sync.
4. Add component and interaction tests.
5. Prepare deployment settings and production environment documentation, then run browser QA before production deployment.
