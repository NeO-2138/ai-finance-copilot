"""Tests for POST /api/insights/ask (app/routers/insights.py).

Auth and settings are swapped out via FastAPI's dependency_overrides, and
the Supabase/Azure calls the route makes are monkeypatched on the router
module itself - no real network calls, no real user data.
"""

import pytest
from fastapi.testclient import TestClient

import app.routers.insights as insights_module
from app.auth import AuthenticatedUser, get_current_user
from app.azure_ai import AzureAiError
from app.config import Settings, get_settings
from app.main import app


def override_get_current_user():
    return AuthenticatedUser(user_id="user-1", access_token="token-1")


def override_get_settings():
    return Settings(
        supabase_url="https://example.supabase.co",
        supabase_anon_key="anon-key",
        azure_ai_foundry_endpoint="https://example.services.ai.azure.com/openai/v1/responses",
        azure_ai_foundry_api_key="azure-key",
        azure_ai_foundry_model_deployment="gpt-5-mini",
    )


@pytest.fixture(autouse=True)
def clear_overrides_after_each_test():
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def authenticated_client(monkeypatch):
    app.dependency_overrides[get_current_user] = override_get_current_user
    app.dependency_overrides[get_settings] = override_get_settings

    monkeypatch.setattr(insights_module, "get_client_for_user", lambda token, settings: object())
    monkeypatch.setattr(insights_module, "fetch_recent_transactions", lambda client: [])
    monkeypatch.setattr(
        insights_module, "fetch_current_month_budget_categories", lambda client, user_id: []
    )

    return TestClient(app)


def test_ask_returns_answer_from_azure(authenticated_client, monkeypatch):
    monkeypatch.setattr(
        insights_module,
        "ask_budget_assistant",
        lambda question, context, settings: "You're on track this month.",
    )

    response = authenticated_client.post(
        "/api/insights/ask", json={"question": "How am I doing?"}
    )

    assert response.status_code == 200
    assert response.json() == {"answer": "You're on track this month."}


def test_ask_rejects_empty_question(authenticated_client):
    response = authenticated_client.post("/api/insights/ask", json={"question": ""})

    assert response.status_code == 422


def test_ask_rejects_question_over_max_length(authenticated_client):
    response = authenticated_client.post(
        "/api/insights/ask", json={"question": "x" * 501}
    )

    assert response.status_code == 422


def test_ask_returns_502_when_azure_errors(authenticated_client, monkeypatch):
    def raise_azure_error(question, context, settings):
        raise AzureAiError("Azure AI Foundry is unreachable")

    monkeypatch.setattr(insights_module, "ask_budget_assistant", raise_azure_error)

    response = authenticated_client.post("/api/insights/ask", json={"question": "test"})

    assert response.status_code == 502


def test_ask_returns_502_when_azure_answer_is_empty(authenticated_client, monkeypatch):
    monkeypatch.setattr(
        insights_module, "ask_budget_assistant", lambda question, context, settings: ""
    )

    response = authenticated_client.post("/api/insights/ask", json={"question": "test"})

    assert response.status_code == 502


def test_ask_requires_authentication():
    client = TestClient(app)

    response = client.post("/api/insights/ask", json={"question": "test"})

    assert response.status_code == 401
