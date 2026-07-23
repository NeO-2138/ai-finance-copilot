# Budget Buddy Project Status

Inspection date: 2026-07-21

## Product goal

Budget Buddy is an AI-powered personal budgeting application that helps users track income, expenses, budgets, savings patterns, and AI-assisted money insights.

The product should feel like a friendly finance coach, while clearly avoiding licensed financial-adviser claims.

## Current status

Budget Buddy is a working local MVP: React frontend with Supabase auth/database, plus a FastAPI backend that answers free-text budgeting questions through Azure AI Foundry. Both a live Supabase project and a live Azure AI Foundry deployment are connected and confirmed working end to end (verified 2026-07-20 - see Validation status).

The app can:

- Show a branded dashboard shell
- Track transactions locally
- Add, edit, delete, search, filter, and sort transactions
- Import transactions from a generic CSV, or a DBS/POSB digibank export (auto-detected and converted; lands as "Uncategorized" since bank exports don't include a category)
- Flag uncategorized imported transactions with a "Review them" shortcut on the Transactions page
- Show 10 transactions at a time in the transaction list with a Show more / Show less control
- Track budget categories locally
- Track savings goals locally
- Persist local demo data in the browser
- Calculate dashboard totals from transaction data
- Show charts for spending, income vs expenses, trends, and budget progress
- Generate rule-based insight cards from transactions and budgets
- Answer free-text budgeting questions ("Can I afford a $1,500 vacation next month?") on a dedicated BudgetBuddyAI chat page, through a FastAPI backend that fetches the user's real transactions/budgets from Supabase and calls Azure AI Foundry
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
- BudgetBuddyAI chat page (`src/pages/BudgetBuddyAiPage.jsx`) - dedicated page (moved off the Insights page), chat bubbles, progressive-reveal answers, animated "thinking" indicator, wired to the backend - live-tested working with a real Supabase project and real Azure AI Foundry deployment
- System prompt tuned so small talk ("hi", "what's your name") gets a short direct answer instead of a full financial data dump
- Live Supabase project created, `schema.sql` applied, and connected via `.env.local` / `backend/.env`
- Live Azure AI Foundry project connected (`gpt-5-mini` deployment)
- Removed the OpenAI-via-Supabase-Edge-Function insight path (`supabase/functions/generate-insights`, `src/services/aiInsightsService.js`, and the "OpenAI coach" UI block) - it was never deployed and is superseded by the Azure AI Foundry backend
- DBS/POSB CSV import (`src/components/transactions/TransactionCsvImport.jsx`) - detects the bank's header by column name (not fixed position) so a reordered/renamed column doesn't silently break it; verified against a real 681-row DBS export with zero parse errors
- Removed unused Vite/CRA boilerplate: `src/App.css`, `src/assets/vite.svg`, `src/assets/react.svg`, `src/assets/hero.png` (none were imported anywhere)
- Backend pytest suite (`backend/tests/`) - covers `finance.py` math, `auth.py` JWT verification branches (missing token, unconfigured Supabase, invalid/expired signature, missing subject claim), `azure_ai.py` request/response handling, and the `/api/insights/ask` + `/api/health` endpoints via `TestClient` with mocked Supabase/Azure calls. Written by hand-reviewing every call signature against the real source since this sandbox can't reach PyPI to actually run pytest - run `pip install -r backend/requirements-dev.txt && pytest` locally to confirm.
- `.github/workflows/ci.yml` - runs frontend lint/test/build and backend pytest on every push/PR to `main`
- Backend deploys via Azure Container Apps' own **Continuous deployment** blade (Portal-based, no manual GitHub Actions secrets needed) - it generates and manages its own workflow file once connected. An earlier hand-written `deploy-backend.yml` (secrets-based) was removed to avoid a duplicate/conflicting deploy workflow.
- Backend `Dockerfile` now honors `$PORT` if set (falls back to 8000), and `backend/.dockerignore` keeps `.venv`/tests/secrets out of the image
- Documented concrete deployment steps for both halves: Azure Container Apps (`backend/README.md`, `az containerapp up`) and Vercel (root `README.md`, auto-detected Vite build)

## Not done yet

- Production deployment (frontend or backend) - config and docs are ready, actual live deployment hasn't happened yet
- Full browser QA (beyond the one manual end-to-end test of BudgetBuddyAI)
- Confirming the new backend pytest suite actually passes (written this session but never executed - this sandbox can't reach PyPI to install pytest)
- Stronger loading, empty, and error states across every sync action
- Chart code-splitting to reduce bundle size
- More complete responsive polish
- Real bank account linking (Plaid-style) - researched for Singapore/DBS specifically; no aggregator integration is practical for a solo developer right now, so CSV import is the supported path instead
- The rule-based insight cards and charts on the Insights/Dashboard pages still read from browser-local demo data (`useLocalStorageState`), not the live Supabase transactions/budgets - only BudgetBuddyAI reads real Supabase data (it fetches independently, server-side). Worth unifying later.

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

- `npm run lint` last confirmed passing 2026-07-20; not re-verified in this sandbox on 2026-07-21 - `node_modules` here was installed on Windows (`@rolldown/binding-win32-x64-msvc` present, no Linux binding), so `npm run build` and `npx vitest run` both fail immediately with a native-binding error, and `eslint` itself times out (a single file load of `eslint-plugin-react-hooks` alone takes ~14s in this sandbox, and the full run exceeds the sandbox's 45s per-command cap). All three changes this session (`RecentTransactions.jsx`, `TransactionsPage.jsx`) were reviewed by hand instead - balanced JSX, no conditional hook calls, single `useState` used unconditionally. Please run `npm run lint` and `npm run build` locally to confirm before merging.
- `npm run build` last confirmed passing 2026-07-19; not re-verified since (Vite/rolldown build tool has a native-module issue in the AI sandbox environment specifically, unrelated to app code - not expected to affect a normal machine)
- Backend: user ran `pip install -r backend/requirements.txt` and `uvicorn app.main:app --reload --port 8000` locally (outside the AI sandbox, which can't reach PyPI or Azure) - booted successfully, `/api/health` returned `supabaseConfigured: true, azureAiConfigured: true`
- End-to-end live test (2026-07-20): signed in via the real Supabase project, asked "Ask Budget Buddy" a question through the running frontend + backend, got a real answer back from Azure AI Foundry (`gpt-5-mini`). Confirms the full chain: Supabase auth -> JWKS token verification -> RLS-scoped Supabase query -> Azure AI Foundry call -> response rendered in the UI.

Known warning:

- The production bundle is currently larger than 500 kB because charting dependencies are bundled into the main app. This is not a build failure. A future optimization can code-split the Insights page.

## Git status summary

Working on branch `feature/savings-goals-supabase-sync`, ahead of `origin/main`. Latest commits: Supabase sync for savings goals, line-ending normalization, themed dropdown/number-input fixes, the `gpt-5.6-luna` model fix, the new FastAPI + Azure AI Foundry backend (built, then corrected twice against the real live deployment - endpoint shape and JWT verification method), removal of the unused OpenAI Edge Function path, moving BudgetBuddyAI to its own chat page, DBS/POSB CSV import support, transaction list pagination, an uncategorized-transactions quick filter, and a Vite-boilerplate cleanup pass.

Other local branches present: `codex/savings-goals-sync`, `codex/subscription-reminders`, `backup/before-squash-b1ad09d`.

The GitHub remote (`https://github.com/NeO-2138/ai-finance-copilot.git`) is configured, but this sandbox's network cannot reach github.com to push (proxy returns 403 on CONNECT) - pushing has to happen from your own machine (`git push origin feature/savings-goals-supabase-sync`).

Note: four stray files may exist locally - `src/App.css.deleted`, `src/assets/hero.png.deleted`, `src/assets/react.svg.deleted`, `src/assets/vite.svg.deleted`. Same sandbox filesystem quirk as before (true delete isn't possible, so they're renamed instead of removed so git still tracks the deletion correctly); they're untracked and safe to delete manually.

## Recommended next tasks

1. Run `pip install -r backend/requirements-dev.txt && pytest` locally to confirm the new backend test suite actually passes.
2. Push `feature/savings-goals-supabase-sync` to GitHub from your own machine, then open a pull request into `main` and merge (this also turns on `ci.yml` for real).
3. Deploy: `az containerapp up` for the backend (see `backend/README.md`), then import the repo into Vercel for the frontend (see root `README.md`) and point `VITE_BACKEND_URL` / `ALLOWED_ORIGINS` at each other.
4. Create the Container App in the Azure Portal, then connect its Continuous Deployment blade to this repo/`main` with Dockerfile path `backend/Dockerfile` (see `backend/README.md`'s Portal walkthrough) so backend deploys become automatic on push to `main`.
5. Delete the four stray `.deleted` files mentioned above.
6. Unify the rule-based insights/charts with live Supabase data instead of local demo data (see "Not done yet"), then run full browser QA.
