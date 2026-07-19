# Budget Buddy API (backend)

FastAPI backend for Budget Buddy. It holds the Azure AI Foundry API key
server-side so it never reaches the browser. The frontend calls this
backend; this backend calls Supabase (as the signed-in user, via Row
Level Security) and Azure AI Foundry.

## Request flow

```
Browser  --Bearer <supabase access token>-->  FastAPI  --RLS-scoped query-->  Supabase
                                                  |
                                                  +--question + financial context-->  Azure AI Foundry
```

The backend never uses a Supabase service-role key. It forwards the
user's own access token to Supabase on every request, so Row Level
Security enforces that a user can only ever see their own transactions
and budgets - identical to what the frontend can already see.

## Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Fill in `.env`:

- `SUPABASE_URL` / `SUPABASE_ANON_KEY`: same values as the frontend's
  `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`. Access tokens are
  verified against Supabase's public JWKS endpoint (derived from
  `SUPABASE_URL`), so no JWT secret is needed - Supabase now signs new
  session tokens with an asymmetric key by default (see
  [Supabase's JWT Signing Keys docs](https://supabase.com/docs/guides/auth/signing-keys)).
  `SUPABASE_JWT_SECRET` in `.env.example` is legacy/unused; leave it blank.
- `AZURE_AI_FOUNDRY_ENDPOINT` / `AZURE_AI_FOUNDRY_API_KEY` /
  `AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT`: from your Azure AI Foundry project
  (https://ai.azure.com). Create a project, deploy a model, and copy the
  full endpoint URL (ending in `/openai/v1/responses`), the key, and the
  deployment name from the deployment's detail page.

## Run locally

```bash
uvicorn app.main:app --reload --port 8000
```

Check `http://localhost:8000/api/health` - it reports whether Supabase
and Azure AI Foundry are configured, without exposing any secret values.

## Creating an Azure AI Foundry project (if you don't have one yet)

1. Go to https://ai.azure.com and sign in with your Azure account.
2. Create a new project (or reuse an existing Azure AI hub).
3. Under "Model catalog" or "Deployments", deploy a model (any chat model
   works - e.g. an Azure OpenAI model, or a third-party model from the
   catalog).
4. Open the deployment and copy its endpoint URL and deployment name.
5. Generate/copy an API key for the deployment (or the resource).
6. Paste those three values into `backend/.env`.

This backend calls Azure's OpenAI-compatible "v1" Responses API
directly (`.../openai/v1/responses`), the same shape OpenAI's own
Responses API uses. Deploying a different model under the same Foundry
resource later only means changing `AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT` -
no code changes.

## Endpoints

- `GET /api/health` - configuration status, no auth required.
- `POST /api/insights/ask` - requires `Authorization: Bearer <supabase access token>`.
  Body: `{"question": "Can I afford a $1,500 vacation next month?"}`.
  Response: `{"answer": "..."}`.

## Deployment

Not deployed yet. Options once ready: Azure App Service, Azure Container
Apps (`Dockerfile` included), or Railway. Set the same environment
variables from `.env` in whichever platform you choose, and set
`ALLOWED_ORIGINS` to your deployed frontend URL.
