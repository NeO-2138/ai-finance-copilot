"""Application settings, loaded from environment variables / .env.

Nothing here is a secret by itself - the actual values live in
`backend/.env`, which is never committed. See `.env.example` for the
list of variables this backend expects.
"""

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Supabase - used to look up the signed-in user's transactions/budgets.
    # SUPABASE_ANON_KEY is the publishable key (same one the frontend uses).
    # Row Level Security still applies: every Supabase call the backend makes
    # is done on behalf of the user by forwarding their access token, so a
    # leaked SUPABASE_ANON_KEY alone can't read anyone's data.
    supabase_url: str = Field(default="")
    supabase_anon_key: str = Field(default="")

    # Not required. Access tokens are verified against Supabase's public
    # JWKS endpoint (derived from supabase_url), not a static secret - see
    # app/auth.py. This field exists only in case a project still signs
    # tokens solely with the legacy shared secret and JWKS returns nothing
    # usable; it's unused by default.
    supabase_jwt_secret: str = Field(default="")

    # Azure AI Foundry - the only thing that ever sees the API key is this
    # backend. The frontend never talks to Azure directly.
    azure_ai_foundry_endpoint: str = Field(default="")
    azure_ai_foundry_api_key: str = Field(default="")
    azure_ai_foundry_model_deployment: str = Field(default="")

    # Comma-separated list of origins allowed to call this API, e.g.
    # "http://localhost:5173,https://budgetbuddy.vercel.app"
    allowed_origins: str = Field(default="http://localhost:5173")

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def is_supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_anon_key)

    @property
    def is_azure_ai_configured(self) -> bool:
        return bool(
            self.azure_ai_foundry_endpoint
            and self.azure_ai_foundry_api_key
            and self.azure_ai_foundry_model_deployment
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
