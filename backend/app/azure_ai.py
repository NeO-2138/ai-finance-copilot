"""Thin wrapper around Azure AI Foundry's OpenAI-compatible "v1" Responses
API (https://<resource>.services.ai.azure.com/openai/v1/responses).

Only this module ever holds the Azure API key. The frontend never talks
to Azure directly - it calls our own /api/insights/ask route, which
calls this module server-side.

This endpoint uses plain bearer-token auth and the same request/response
shape as OpenAI's own Responses API, so switching to a different model
deployed under the same Foundry resource later is just a config change
(AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT), not a code change.
"""

import json
from typing import Any

import httpx

from app.config import Settings

SYSTEM_PROMPT = (
    "You are Budget Buddy, a careful personal budgeting assistant. "
    "Explain the user's money patterns and answer their question in plain, "
    "friendly language. Do not provide legal, tax, investment, or "
    "professional financial advice, and say so if asked for it. Treat the "
    "provided totals and category breakdowns as ground truth - never "
    "recalculate or contradict them. Keep the answer to one short "
    "paragraph plus, if useful, up to two concrete next steps."
)


class AzureAiError(Exception):
    """Raised when Azure AI Foundry can't produce a response."""


def _extract_output_text(response_body: dict[str, Any]) -> str:
    if response_body.get("output_text"):
        return response_body["output_text"]

    for item in response_body.get("output", []):
        for content in item.get("content", []):
            if content.get("type") == "output_text" and content.get("text"):
                return content["text"]

    return ""


def ask_budget_assistant(
    question: str,
    financial_context: dict[str, Any],
    settings: Settings,
) -> str:
    if not settings.is_azure_ai_configured:
        raise AzureAiError(
            "Azure AI Foundry is not configured on the backend yet. Set "
            "AZURE_AI_FOUNDRY_ENDPOINT, AZURE_AI_FOUNDRY_API_KEY, and "
            "AZURE_AI_FOUNDRY_MODEL_DEPLOYMENT in backend/.env."
        )

    user_content = json.dumps(
        {"financialContext": financial_context, "question": question}
    )

    try:
        response = httpx.post(
            settings.azure_ai_foundry_endpoint,
            headers={
                "Authorization": f"Bearer {settings.azure_ai_foundry_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "input": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_content},
                ],
                "max_output_tokens": 400,
                "model": settings.azure_ai_foundry_model_deployment,
                "reasoning": {"effort": "low"},
            },
            timeout=30.0,
        )
    except httpx.HTTPError as error:
        raise AzureAiError(f"Could not reach Azure AI Foundry: {error}") from error

    if response.status_code >= 400:
        try:
            error_body = response.json()
            error_message = error_body.get("error", {}).get("message", response.text)
        except ValueError:
            error_message = response.text

        raise AzureAiError(
            f"Azure AI Foundry request failed ({response.status_code}): {error_message}"
        )

    return _extract_output_text(response.json()).strip()
