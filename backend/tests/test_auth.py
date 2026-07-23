"""Tests for app/auth.py's Supabase JWT verification.

Real JWKS verification needs network access to Supabase, so these tests
stub out _get_jwks_client and jwt.decode instead of hitting the network -
what's under test is Budget Buddy's own logic (missing token, unconfigured
Supabase, invalid signature, missing subject claim), not PyJWT itself.
"""

import jwt as pyjwt
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.auth import AuthenticatedUser, get_current_user
from app.config import Settings


def make_settings(supabase_url="https://example.supabase.co", supabase_anon_key="anon-key"):
    return Settings(supabase_url=supabase_url, supabase_anon_key=supabase_anon_key)


def make_credentials(token="a-token"):
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)


class FakeSigningKey:
    key = "fake-key"


class FakeJwksClient:
    def get_signing_key_from_jwt(self, token):
        return FakeSigningKey()


def test_missing_credentials_raises_401():
    with pytest.raises(HTTPException) as exc_info:
        get_current_user(credentials=None, settings=make_settings())

    assert exc_info.value.status_code == 401


def test_supabase_not_configured_raises_503():
    settings = Settings(supabase_url="", supabase_anon_key="")

    with pytest.raises(HTTPException) as exc_info:
        get_current_user(credentials=make_credentials(), settings=settings)

    assert exc_info.value.status_code == 503


def test_valid_token_returns_authenticated_user(monkeypatch):
    monkeypatch.setattr("app.auth._get_jwks_client", lambda supabase_url: FakeJwksClient())
    monkeypatch.setattr(
        "app.auth.jwt.decode",
        lambda token, key, algorithms, audience: {"sub": "user-123"},
    )

    user = get_current_user(
        credentials=make_credentials("good-token"), settings=make_settings()
    )

    assert isinstance(user, AuthenticatedUser)
    assert user.user_id == "user-123"
    assert user.access_token == "good-token"


def test_invalid_signature_raises_401(monkeypatch):
    monkeypatch.setattr("app.auth._get_jwks_client", lambda supabase_url: FakeJwksClient())

    def raise_invalid(*args, **kwargs):
        raise pyjwt.InvalidTokenError("bad signature")

    monkeypatch.setattr("app.auth.jwt.decode", raise_invalid)

    with pytest.raises(HTTPException) as exc_info:
        get_current_user(credentials=make_credentials("bad-token"), settings=make_settings())

    assert exc_info.value.status_code == 401


def test_expired_token_raises_401(monkeypatch):
    monkeypatch.setattr("app.auth._get_jwks_client", lambda supabase_url: FakeJwksClient())

    def raise_expired(*args, **kwargs):
        raise pyjwt.ExpiredSignatureError("token expired")

    monkeypatch.setattr("app.auth.jwt.decode", raise_expired)

    with pytest.raises(HTTPException) as exc_info:
        get_current_user(credentials=make_credentials("expired-token"), settings=make_settings())

    assert exc_info.value.status_code == 401


def test_token_without_subject_raises_401(monkeypatch):
    monkeypatch.setattr("app.auth._get_jwks_client", lambda supabase_url: FakeJwksClient())
    monkeypatch.setattr("app.auth.jwt.decode", lambda *args, **kwargs: {})

    with pytest.raises(HTTPException) as exc_info:
        get_current_user(credentials=make_credentials("no-sub-token"), settings=make_settings())

    assert exc_info.value.status_code == 401
