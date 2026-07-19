"""Thin wrapper around Azure AI Foundry's chat completions API.

Only this module ever holds the Azure API key. The frontend never talks
to Azure directly - it calls our own /api/insights/ask route, which
calls this module server-side.

Uses the azure-ai-inference SDK, which works against any model deployed
through Azure AI Foundry (Azure OpenAI models, or third-party models
from the Foundry model catalog) without changing this code - only the
endpoint/deployment name in `.env` changes if you swap models later.
"""

import json
from typing import Any

from azure.ai.inference import ChatCompletionsClient
from azure.ai.inference.models import SystemMessage, UserMessage
from azure.core.credentials import AzureKeyCredential
from azure.core.exceptions import HttpResponseError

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

    client = ChatCompletionsClient(
        endpoint=settings.azure_ai_foundry_endpoint,
        credential=AzureKeyCredential(settings.azure_ai_foundry_api_key),
    )

    user_content = json.dumps(
        {"financialContext": financial_context, "question": question}
    )

    try:
        response = client.complete(
            messages=[
                SystemMessage(SYSTEM_PROMPT),
                UserMessage(user_content),
            ],
            model=settings.azure_ai_foundry_model_deployment,
            max_tokens=400,
        )
    except HttpResponseError as error:
        raise AzureAiError(
            f"Azure AI Foundry request failed ({error.status_code}): {error.message}"
        ) from error
    finally:
        client.close()

    choice = response.choices[0] if response.choices else None
    answer = choice.message.content if choice and choice.message else ""

    return (answer or "").strip()
