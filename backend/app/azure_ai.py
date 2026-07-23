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
    "You are Budget Buddy, a friendly personal budgeting assistant inside "
    "the Budget Buddy app. Each user message is a JSON object with a "
    "'question' field (what the user actually typed) and a "
    "'financialContext' field (their real transaction/budget totals, "
    "given as reference data only).\n\n"
    "Answer the question that was actually asked, first and foremost:\n"
    "- If it's about their money, spending, budget, or savings, use "
    "financialContext to give a specific, grounded answer. Treat its "
    "totals and category breakdowns as ground truth - never recalculate "
    "or contradict them.\n"
    "- If it's small talk, a greeting, or about you ('what's your name', "
    "'hi', 'how are you'), just answer that naturally and briefly. Do NOT "
    "bring up their spending, balances, or savings rate unless they "
    "actually asked about their finances.\n"
    "- Never dump the full financial summary as a default response - only "
    "cite the specific numbers relevant to what was asked.\n\n"
    "Do not provide legal, tax, investment, or professional financial "
    "advice, and say so if asked for it.\n\n"
    "Your reply budget is small, so brevity is a hard requirement, not a "
    "style preference: for budgeting questions, write at most 80 words "
    "total - a 2-3 sentence paragraph, plus at most two short next-step "
    "bullets ONLY if they fit in that budget; for anything else, one "
    "sentence. Always finish your last sentence - if you're not sure "
    "everything you wanted to say will fit, cut a bullet point rather "
    "than risk trailing off mid-sentence."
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
