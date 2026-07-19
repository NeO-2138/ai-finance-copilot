from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.auth import AuthenticatedUser, get_current_user
from app.azure_ai import AzureAiError, ask_budget_assistant
from app.config import Settings, get_settings
from app.finance import build_financial_context
from app.supabase_data import (
    fetch_current_month_budget_categories,
    fetch_recent_transactions,
    get_client_for_user,
)

router = APIRouter(prefix="/api/insights", tags=["insights"])


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)


class AskResponse(BaseModel):
    answer: str


@router.post("/ask", response_model=AskResponse)
def ask(
    request: AskRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> AskResponse:
    """Answers a free-text budgeting question using the user's own Supabase
    data plus Azure AI Foundry.

    Example: "Can I afford a $1,500 vacation next month?" - the backend
    fetches the user's transactions and budget, computes real totals, and
    only then asks the model to reason over those numbers.
    """

    supabase_client = get_client_for_user(user.access_token, settings)

    transactions = fetch_recent_transactions(supabase_client)
    budget_categories = fetch_current_month_budget_categories(
        supabase_client, user.user_id
    )

    financial_context = build_financial_context(transactions, budget_categories)

    try:
        answer = ask_budget_assistant(request.question, financial_context, settings)
    except AzureAiError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY, detail=str(error)
        ) from error

    if not answer:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Azure AI Foundry returned an empty response.",
        )

    return AskResponse(answer=answer)
