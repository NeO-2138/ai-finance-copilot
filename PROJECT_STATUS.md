# Budget Buddy Project Status

Inspection date: 2026-07-20

## Product goal

Budget Buddy is an AI-powered personal budgeting application that helps users track income, expenses, budgets, savings patterns, and AI-assisted money insights.

The product should feel like a friendly finance coach, while clearly avoiding licensed financial-adviser claims.

## Current status

Budget Buddy is now a working local MVP frontend with Supabase foundations, plus a new FastAPI backend that adds a second, question-and-answer AI path through Azure AI Foundry.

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
- Call an optional Supabase Edge Function for OpenAI-generated insight summaries (kept as a fallback path)
- Answer free-text budgeting questions ("Can I afford a $1,500 vacation next month?") through a new FastAPI backend that fetches the user's real transactions/budgets from Supabase and calls Azure AI Foundry
- Scaffold Supabase auth, profile sync, transaction sync, budget sync, savings goal sync, database tables, and RLS policies

## Current technology stack

- Frontend: React, Vite, JavaScript
- Styling: Tailwind CSS
- Auth/database foundation: Supabase
- Charts: Recharts
- CSV parsing: Papa Parse
- Backend: FastAPI (Python), in `backend/` - verifies the user's Supabase access token, fetches their data via RLS-scoped Supabase queries, and calls Azure AI Foundry
- AI integration paths: (1) FastAPI backend calling Azure AI Foundry via `azure-ai-inference` (primary, new); (2) Supabase Edge Function calling OpenAI's Responses API (fallback, unchanged)
- Validation: ESLint and Vite production build for the frontend; `python -m py_compile` for the backend (dependency install untested in this sandbox - see Validation status)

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
- Custom themed dropdown component (`src/components/ui/Select.jsx`) replacing all native `<select>` elements, which rendered with OS-default (non-themeable) popup styling
- Hidden native number-input spinner arrows globally so number fields match the dark theme
- FastAPI backend (`backend/`) with Supabase JWT verification, RLS-scoped Supabase queries (no service-role key used), deterministic finance calculations mirrored from the frontend, an Azure AI Foundry client wrapper, and a `POST /api/insights/ask` endpoint
- "Ask Budget Buddy" question box on the Insights page, wired to the new backend

## Not done yet

- Production deployment (frontend or backend)
- Backend dependencies have not been installed/run in this sandbox - PyPI access is blocked here (403 via proxy), so only `py_compile` syntax-checked, not import- or runtime-verified. Run `pip install -r backend/requirements.txt` and `uvicorn app.main:app --reload` locally to confirm.
- Azure AI Foundry project not created yet - no real endpoint/key/deployment configured, so `/api/insights/ask` will return "not configured" until `backend/.env` is filled in
- Full browser QA
- Dedicated automated tests (frontend or backend)
- Stronger loading, empty, and error states across every sync action
- Supabase Edge Function deployment verification
- Chart code-splitting to reduce bundle size
- More complete responsive polish

## Security model

- Supabase Row Level Security policies scope rows to `auth.uid()`.
- Frontend code uses only publishable Supabase configuration; it never holds an AI provider key.
- OpenAI calls are routed through a Supabase Edge Function so that key remains server-side (fallback path).
- Azure AI Foundry calls are routed through the new FastAPI backend; the frontend calls the backend, the backend calls Azure. The Azure API key only ever lives in `backend/.env`.
- The backend forwards each user's own Supabase access token on every Supabase query, so Row Level Security scopes the data - the backend does not use (and does not need) a Supabase service-role key.
- The backend verifies the Supabase access token's signature (`SUPABASE_JWT_SECRET`) before trusting the `user_id` in it.
- AI is used for explanation and coaching only; financial calculations remain deterministic app logic (mirrored in Python in `backend/app/finance.py`).
- `.env.local`, `backend/.env`, and real secrets should never be committed.

## Validation status

Most recent validation:

- `npm run lint` passed (2026-07-20)
- `npm run build` last confirmed passing 2026-07-19; not re-verified today due to a sandbox-specific native module issue (Vite/rolldown binary mismatch) unrelated to app code
- Backend: `python -m py_compile` passed on every file in `backend/app` (2026-07-20). Dependency install (`pip install -r backend/requirements.txt`) and a live `uvicorn` boot were attempted but blocked by this sandbox's network policy (PyPI returned 403 via the proxy) - needs to be verified on a machine with normal PyPI access before trusting it end to end.

Known warning:

- The production bundle is currently larger than 500 kB because charting dependencies are bundled into the main app. This is not a build failure. A future optimization can code-split the Insights page.

## Git status summary

Working on branch `feature/savings-goals-supabase-sync`, ahead of `origin/main`. Latest commits: Supabase sync for savings goals, line-ending normalization, themed dropdown/number-input fixes, the `gpt-5.6-luna` model fix, and the new FastAPI + Azure AI Foundry backend. Not yet merged into `main` or pushed.

Other local branches present: `codex/savings-goals-sync`, `codex/subscription-reminders`, `backup/before-squash-b1ad09d`.

## Recommended next tasks

1. Install backend dependencies and run `uvicorn app.main:app --reload` locally to confirm the backend actually boots (untested end to end in this sandbox - see Validation status).
2. Create an Azure AI Foundry project, deploy a model, and fill in `backend/.env` (see `backend/README.md`) so `/api/insights/ask` returns real answers instead of "not configured."
3. Open a pull request for `feature/savings-goals-supabase-sync` into `main` and merge.
4. Apply the updated `supabase/schema.sql` (new `savings_goals` table) to the live Supabase project.
5. Prepare deployment settings for both frontend (Vercel) and backend (Azure App Service / Container Apps / Railway), then run browser QA before production deployment.
