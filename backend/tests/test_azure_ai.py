"""Tests for app/azure_ai.py's Azure AI Foundry client.

httpx.post is monkeypatched so these run offline - what's under test is
Budget Buddy's own request/response handling (missing config, parsing
output_text vs. the nested output array, HTTP error bodies, network
failures), not Azure itself.
"""

import httpx
import pytest

from app.azure_ai import AzureAiError, ask_budget_assistant
from app.config import Settings


def make_settings(**overrides):
    values = {
        "azure_ai_foundry_endpoint": "https://example.services.ai.azure.com/openai/v1/responses",
        "azure_ai_foundry_api_key": "test-key",
        "azure_ai_foundry_model_deployment": "gpt-5-mini",
    }
    values.update(overrides)
    return Settings(**values)


class FakeResponse:
    def __init__(self, status_code, json_body, text=None):
        self.status_code = status_code
        self._json_body = json_body
        self.text = text if text is not None else str(json_body)

    def json(self):
        return self._json_body


def test_raises_when_azure_not_configured():
    settings = Settings()  # every azure_* field defaults to blank

    with pytest.raises(AzureAiError, match="not configured"):
        ask_budget_assistant("hi", {}, settings)


def test_returns_output_text_field(monkeypatch):
    monkeypatch.setattr(
        "app.azure_ai.httpx.post",
        lambda *args, **kwargs: FakeResponse(200, {"output_text": "You're doing fine."}),
    )

    answer = ask_budget_assistant("How am I doing?", {}, make_settings())

    assert answer == "You're doing fine."


def test_extracts_text_from_nested_output_array(monkeypatch):
    body = {
        "output": [
            {"content": [{"type": "output_text", "text": "Nested answer."}]},
        ]
    }
    monkeypatch.setattr("app.azure_ai.httpx.post", lambda *args, **kwargs: FakeResponse(200, body))

    answer = ask_budget_assistant("q", {}, make_settings())

    assert answer == "Nested answer."


def test_returns_empty_string_when_no_output_text_found(monkeypatch):
    monkeypatch.setattr("app.azure_ai.httpx.post", lambda *args, **kwargs: FakeResponse(200, {}))

    answer = ask_budget_assistant("q", {}, make_settings())

    assert answer == ""


def test_raises_on_http_error_status_with_message(monkeypatch):
    monkeypatch.setattr(
        "app.azure_ai.httpx.post",
        lambda *args, **kwargs: FakeResponse(429, {"error": {"message": "rate limited"}}),
    )

    with pytest.raises(AzureAiError, match="rate limited"):
        ask_budget_assistant("q", {}, make_settings())


def test_raises_on_network_error(monkeypatch):
    def raise_timeout(*args, **kwargs):
        raise httpx.ConnectTimeout("timed out")

    monkeypatch.setattr("app.azure_ai.httpx.post", raise_timeout)

    with pytest.raises(AzureAiError, match="Could not reach Azure AI Foundry"):
        ask_budget_assistant("q", {}, make_settings())


def test_sends_question_and_financial_context_as_user_message(monkeypatch):
    captured = {}

    def fake_post(url, headers=None, json=None, timeout=None):
        captured["url"] = url
        captured["headers"] = headers
        captured["json"] = json
        return FakeResponse(200, {"output_text": "ok"})

    monkeypatch.setattr("app.azure_ai.httpx.post", fake_post)

    settings = make_settings()
    ask_budget_assistant("Can I afford a vacation?", {"summary": {"income": 100}}, settings)

    assert captured["url"] == settings.azure_ai_foundry_endpoint
    assert captured["headers"]["Authorization"] == f"Bearer {settings.azure_ai_foundry_api_key}"
    assert captured["json"]["model"] == settings.azure_ai_foundry_model_deployment
    assert captured["json"]["input"][0]["role"] == "system"
    assert captured["json"]["input"][1]["role"] == "user"
    assert "Can I afford a vacation?" in captured["json"]["input"][1]["content"]
