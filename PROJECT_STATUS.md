# Budget Buddy Project Status

Inspection date: 2026-07-20

## Product goal

Budget Buddy is an AI-powered personal budgeting application that helps users track income, expenses, budgets, savings patterns, and AI-assisted money insights.

The product should feel like a friendly finance coach, while clearly avoiding licensed financial-adviser claims.

## Current status

Budget Buddy is a working local MVP: React frontend with Supabase auth/database, plus a FastAPI backend that answers free-text budgeting questions through Azure AI Foundry. Both a live Supabase project and a live Azure AI Foundry deployment are connected and confirmed working end to end (verified 2026-07-20 - see Validation status).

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
- Answer free-text budgeting questions ("Can I afford a $1,500 vacation next month?") through a FastAPI backend that fetches the user's real transactions/budgets from Supabase and calls Azure AI Foundry
- Scaffold Supabase auth, profile sync, transaction sync, budget sync, savings goal sync, database tables, and RLS policies

## Current technology stack

- Frontend: React, Vite, JavaScript
- Styling: Tailwind CSS
- Auth/database foundation: Supabase (live project connected)
- Charts: Recharts
- CSV parsing: Papa Parse
- Backend: FastAPI (Python), in `backend/` - verifies the user's Supabase access token via JWKS, fetches their data via RLS-scoped Supabase queries, and calls Azure AI Foundry
- AI integration: FastAPI backend calling Azure AI Foundry's OpenAI-compatible v1 Responses API directly via `httpx` (live deployment connected, model: `gpt-5-mini`). An earlier OpenAI-via-Supabase-Edge-Function path was removed - Azure AI Foundry is now the only AI path.
- Validation: ESLint and Vite production build for the frontend; live end-to-end test for the backend (see Validation status)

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
- Savings goals page with local progress tracking
- Supabase sync for savings goals (fetch/create/delete, RLS-scoped `savings_goals` table)
- Public README rewritten for the actual project
- Custom themed dropdown component (`src/components/ui/Select.jsx`) replacing all native `<select>` elements, which rendered with OS-default (non-themeable) popup styling
- Hidden native number-input spinner arrows globally so number fields match the dark theme
- FastAPI backend (`backend/`) with Supabase JWT verification (via JWKS), RLS-scoped Supabase queries (no service-role key used), deterministic finance calculations mirrored from the frontend, an Azure AI Foundry client, and a `POST /api/insights/ask` endpoint
- "Ask Budget Buddy" question box on the Insights page, wired to the backend - live-tested working with a real Supabase project and real Azure AI Foundry deployment
- Live Supabase project created, `schema.sql` applied, and connected via `.env.local` / `backend/.env`
- Live Azure AI Foundry project connected (`gpt-5-mini` deployment)
- Removed the OpenAI-via-Supabase-Edge-Function insight path (`supabase/functions/generate-insights`, `src/services/aiInsightsService.js`, and the "OpenAI coach" UI block) - it was never deployed and is superseded by the Azure AI Foundry backend

## Not done yet

- Production deployment (frontend or backend)
- Full browser QA (beyond the one manual end-to-end test of "Ask Budget Buddy")
- Dedicated automated tests (frontend or backend)
- Stronger loading, empty, and error states across every sync action
- Chart code-splitting to reduce bundle size
- More complete responsive polish
- The rule-based insight cards and charts on the Insights/Dashboard pages still read from browser-local demo data (`useLocalStorageState`), not the live Supabase transactions/budgets - only the new "Ask Budget Buddy" box reads real Supabase data (it fetches independently, server-side). Worth unifying later.

## Security model

- Supabase Row Level Security policies scope rows to `auth.uid()`.
- Frontend code uses only publishable Supabase configuration; it never holds an AI provider key.
- Azure AI Foundry calls are routed through the FastAPI backend; the frontend calls the backend, the backend calls Azure. The Azure API key only ever lives in `backend/.env`.
- The backend forwards each user's own Supabase access token on every Supabase query, so Row Level Security scopes the data - the backend does not use (and does not need) a Supabase service-role key.
- The backend verifies each Supabase access token's signature against Supabase's public JWKS endpoint before trusting the `user_id` in it (see `backend/app/auth.py`) - Supabase signs new tokens with an asymmetric key by default, so a static shared secret isn't used.
- AI is used for explanation and coaching only; financial calculations remain deterministic app logic (mirrored in Python in `backend/app/finance.py`).
- `.env.local`, `backend/.env`, and real secrets should never be committed.

## Validation status

Most recent validation:

- `npm run lint` passed (2026-07-20)
- `npm run build` last confirmed passing 2026-07-19; not re-verified since (Vite/rolldown build tool has a native-module issue in the AI sandbox environment specifically, unrelated to app code - not expected to affect a normal machine)
- Backend: user ran `pip install -r backend/requirements.txt` and `uvicorn app.main:app --reload --port 8000` locally (outside the AI sandbox, which can't reach PyPI or Azure) - booted successfully, `/api/health` returned `supabaseConfigured: true, azureAiConfigured: true`
- End-to-end live test (2026-07-20): signed in via the real Supabase project, asked "Ask Budget Buddy" a question through the running frontend + backend, got a real answer back from Azure AI Foundry (`gpt-5-mini`). Confirms the full chain: Supabase auth -> JWKS token verification -> RLS-scoped Supabase query -> Azure AI Foundry call -> response rendered in the UI.

Known warning:

- The production bundle is currently larger than 500 kB because charting dependencies are bundled into the main app. This is not a build failure. A future optimization can code-split the Insights page.

## Git status summary

Working on branch `feature/savings-goals-supabase-sync`, ahead of `origin/main`. Latest commits: Supabase sync for savings goals, line-ending normalization, themed dropdown/number-input fixes, the `gpt-5.6-luna` model fix, the new FastAPI + Azure AI Foundry backend (built, then corrected twice against the real live deployment - endpoint shape and JWT verification method), and removal of the unused OpenAI Edge Function path. Not yet merged into `main` or pushed.

Other local branches present: `codex/savings-goals-sync`, `codex/subscription-reminders`, `backup/before-squash-b1ad09d`.

Note: two stray files may exist locally - `src/services/aiInsightsService.js.deleted` and `supabase/functions/generate-insights/index.ts.deleted`. These are leftovers from a sandbox filesystem quirk that blocked true file deletion (renamed instead of removed so git would still track the deletion correctly); they're untracked and safe to delete manually.

## Recommended next tasks

1. Delete the two stray `.deleted` files mentioned above.
2. Open a pull request for `feature/savings-goals-supabase-sync` into `main` and merge.
3. Unify the rule-based insights/charts with live Supabase data instead of local demo data (see "Not done yet").
4. Add stronger loading and error states around Supabase sync, and dedicated automated tests.
5. Prepare deployment settings for both frontend (Vercel) and backend (Azure App Service / Container Apps / Railway), then run full browser QA before production deployment.
