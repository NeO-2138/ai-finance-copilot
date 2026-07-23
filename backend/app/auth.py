"""Verifies incoming Supabase access tokens.

The frontend sends the user's Supabase session access token as a normal
Bearer token. We verify it here (so a caller can't just claim to be any
user_id they like) and pass the *raw token* forward to the Supabase
client, which lets Supabase's Row Level Security do the actual data
scoping - this backend never needs a service-role key.

Verification uses Supabase's public JWKS discovery endpoint
(https://<project>.supabase.co/auth/v1/.well-known/jwks.json) rather
than a static shared secret. Supabase now signs new session tokens with
an asymmetric key by default and only keeps the legacy shared secret
around to verify old tokens - see
https://supabase.com/docs/guides/auth/signing-keys. Fetching the
current public key from JWKS on every request (PyJWT caches it) means
this keeps working across Supabase's own key rotations with no config
changes here.
"""

from functools import lru_cache

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import Settings, get_settings

bearer_scheme = HTTPBearer(auto_error=False)


class AuthenticatedUser:
    def __init__(self, user_id: str, access_token: str):
        self.user_id = user_id
        self.access_token = access_token


@lru_cache
def _get_jwks_client(supabase_url: str) -> jwt.PyJWKClient:
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    # PyJWKClient caches the fetched keys in memory and only re-fetches
    # when it sees an unrecognized `kid`, so this doesn't hit Supabase on
    # every request.
    return jwt.PyJWKClient(jwks_url)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token. Sign in and try again.",
        )

    if not settings.is_supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured on the backend yet.",
        )

    token = credentials.credentials

    try:
        jwks_client = _get_jwks_client(settings.supabase_url)
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["ES256", "RS256", "HS256"],
            audience="authenticated",
        )
    except jwt.PyJWTError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired or is invalid. Please sign in again.",
        ) from error

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token did not contain a user id.",
        )

    return AuthenticatedUser(user_id=user_id, access_token=token)
