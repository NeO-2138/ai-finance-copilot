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

## Deployment (Azure Container Apps) - Portal walkthrough

Prefer clicking through the Azure Portal instead of the CLI? Here's the
same result done that way:

1. Go to [portal.azure.com](https://portal.azure.com), search
   **Container Apps** in the top search bar, select it, then
   **Create > Container App**.
2. **Basics** tab: Resource group -> **Create new**, e.g.
   `budget-buddy-rg`. Container app name: `budget-buddy-api`.
   Deployment source: **Container image**. Under Container Apps
   environment, pick a region near you and leave the environment on
   its default value.
3. Select **Next: Container**, then **Use quickstart image** (you'll
   swap this for the real backend in the next step - Azure needs the
   app to exist before it can connect it to a repo).
4. **Review + create -> Create**. Wait for "Your deployment is
   complete", then **Go to resource**.
5. On the container app's page, open the **Continuous deployment**
   item in the left sidebar. Connect your GitHub account, select this
   repo and the `main` branch, and set the Dockerfile location to
   `backend/Dockerfile` (it isn't in the repo root). Leave "Service
   principal" on **Create new**, then **Start continuous deployment**.
   Azure builds the image from `backend/Dockerfile`, deploys it, and
   commits its own GitHub Actions workflow file into
   `.github/workflows/` to keep redeploying on every push to `main`.
6. Once that first deploy finishes, open **Containers** in the
   sidebar (or **Application** -> **Containers**) -> **Edit and
   deploy** -> the **Environment variables** tab, and add the same
   values from `backend/.env`:

   ```text
   SUPABASE_URL
   SUPABASE_ANON_KEY
   AZURE_AI_FOUNDRY_ENDPOINT
   AZURE_AI_FOUNDRY_API_KEY
   AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT
   ALLOWED_ORIGINS   (set this to your Vercel URL once you have it)
   ```

   For the two secret-like values (Supabase anon key, Azure API key),
   use **Reference a secret** and create the secret first under
   **Settings -> Secrets** rather than pasting them as plain env vars.
   Save, which creates a new revision with the updated config.
7. Copy the **Application Url** from the container app's Overview
   page - that's your `VITE_BACKEND_URL` for the frontend.

## Deployment (Azure Container Apps) - CLI walkthrough

Uses the `Dockerfile` in this folder. The `az containerapp up` command
below creates everything needed (resource group, Container Apps
environment, Azure Container Registry, and the app itself) from your
local source in one step - convenient for a first deploy; you can swap
in a CI/CD pipeline later that builds and pushes the image on every
push to `main` instead.

1. Install the Azure CLI, then sign in:

   ```bash
   az login
   az extension add --name containerapp --upgrade
   ```

2. From the `backend/` folder, deploy:

   ```bash
   az containerapp up \
     --name budget-buddy-api \
     --resource-group budget-buddy-rg \
     --location eastus \
     --source .
   ```

   This builds the `Dockerfile` in Azure, pushes it to a new Azure
   Container Registry, and creates the Container App. It prints the
   app's public URL (`https://budget-buddy-api.<random>.<region>.azurecontainerapps.io`)
   when done.

3. Set the real environment variables (same values as `backend/.env`,
   but with `ALLOWED_ORIGINS` pointing at your deployed frontend, e.g.
   the Vercel URL):

   ```bash
   az containerapp update \
     --name budget-buddy-api \
     --resource-group budget-buddy-rg \
     --set-env-vars \
       SUPABASE_URL=secretref:supabase-url \
       SUPABASE_ANON_KEY=secretref:supabase-anon-key \
       AZURE_AI_FOUNDRY_ENDPOINT=secretref:azure-endpoint \
       AZURE_AI_FOUNDRY_API_KEY=secretref:azure-api-key \
       AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT=gpt-5-mini \
       ALLOWED_ORIGINS=https://your-app.vercel.app
   ```

   Register the `secretref:` values first with `az containerapp secret
   set` so the API key never ends up in shell history or CLI output -
   see `az containerapp secret set --help`. Values without a secret
   (like the model deployment name and allowed origins) can be passed
   as plain `KEY=value`.

4. Redeploy after code changes:

   ```bash
   az containerapp up \
     --name budget-buddy-api \
     --resource-group budget-buddy-rg \
     --source .
   ```

5. Update the frontend's `VITE_BACKEND_URL` (in Vercel's environment
   variables) to the Container App's URL from step 2, and redeploy the
   frontend.

Other options if you'd rather not use Azure Container Apps: Azure App
Service (deploys from source instead of the `Dockerfile` directly, more
manual Python runtime config), or Railway (connects straight to the
GitHub repo and builds the same `Dockerfile` automatically on push).

## Deployment - automated redeploys (GitHub Actions)

`.github/workflows/deploy-backend.yml` rebuilds and redeploys the
backend automatically on every push to `main` that touches `backend/`.
It builds the image on GitHub's own runner (Azure ACR Tasks - i.e.
building the image *inside* Azure - is blocked on the Azure for
Students subscription tier), pushes it to Azure Container Registry,
then updates the Container App to that image. It authenticates to
Azure with a plain service-principal client secret rather than OIDC,
since the OIDC federated-credential path in the Azure Portal's own
Continuous Deployment setup failed twice with `AADSTS700213`.

One-time setup, from a machine with the Azure CLI installed:

1. Get your subscription ID and confirm the resource group name:

   ```bash
   az account show --query id -o tsv
   az group list -o table
   ```

2. Create a service principal scoped to just the backend's resource
   group (replace `<SUBSCRIPTION_ID>` and adjust the resource group
   name if yours differs from `budget-buddy-rg`):

   ```bash
   az ad sp create-for-rbac \
     --name "budget-buddy-deploy" \
     --role contributor \
     --scopes /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/budget-buddy-rg
   ```

   This prints `appId`, `password`, and `tenant`. Build this JSON from
   those three values plus your subscription ID:

   ```json
   {
     "clientId": "<appId>",
     "clientSecret": "<password>",
     "subscriptionId": "<SUBSCRIPTION_ID>",
     "tenantId": "<tenant>"
   }
   ```

3. Get the ACR admin credentials (Admin User must be enabled on the
   registry - Settings -> Access keys in the Portal):

   ```bash
   az acr credential show --name budgetbuddy
   ```

4. In the GitHub repo, go to Settings -> Secrets and variables ->
   Actions and add:

   - Secret `AZURE_CREDENTIALS` - the JSON object from step 2.
   - Secret `ACR_USERNAME` - `username` from step 3.
   - Secret `ACR_PASSWORD` - one of the `passwords[].value` from step 3.

5. Only if your actual resource names differ from the workflow's
   defaults (`budgetbuddy` registry, `budget-buddy-rg` resource group,
   `budget-buddy-api` container app), add matching repo **Variables**
   (same Settings page, Variables tab) named `ACR_NAME`,
   `AZURE_RESOURCE_GROUP`, and `AZURE_CONTAINERAPP_NAME`.

After that, pushing backend changes to `main` redeploys automatically -
check the Actions tab for progress. The old manual sequence (`docker
build` + `docker push` + `az containerapp update --image`, see the CLI
walkthrough above) still works as a fallback.
