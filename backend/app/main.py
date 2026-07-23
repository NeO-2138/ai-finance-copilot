from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import insights

settings = get_settings()

app = FastAPI(
    title="Budget Buddy API",
    description=(
        "Backend for Budget Buddy. Holds the Azure AI Foundry API key and "
        "the Supabase JWT secret so neither ever reaches the browser."
    ),
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(insights.router)


@app.get("/api/health")
def health() -> dict[str, object]:
    return {
        "azureAiConfigured": settings.is_azure_ai_configured,
        "status": "ok",
        "supabaseConfigured": settings.is_supabase_configured,
    }
