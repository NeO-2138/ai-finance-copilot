const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const isBudgetAssistantConfigured = Boolean(backendUrl);

export async function askBudgetAssistant({ accessToken, question }) {
  if (!backendUrl) {
    throw new Error("The Budget Buddy backend is not configured yet.");
  }

  if (!accessToken) {
    throw new Error("Sign in to ask Budget Buddy a question.");
  }

  const response = await fetch(`${backendUrl}/api/insights/ask`, {
    body: JSON.stringify({ question }),
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.detail ?? "Budget Buddy could not answer that question right now.",
    );
  }

  return data?.answer ?? "";
}
