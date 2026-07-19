const corsHeaders = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Origin": "*",
};

type InsightRequest = {
  budgetCategories?: Array<{
    limit: number;
    name: string;
    spent: number;
  }>;
  ruleInsights?: Array<{
    body: string;
    label: string;
    title: string;
  }>;
  transactions?: Array<{
    amount: number;
    category: string;
    date: string;
    description: string;
    type: "income" | "expense";
  }>;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
    status,
  });
}

function extractOutputText(responseBody: {
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
  output_text?: string;
}) {
  if (responseBody.output_text) {
    return responseBody.output_text;
  }

  return (
    responseBody.output
      ?.flatMap((item) => item.content ?? [])
      .find((contentItem) => contentItem.type === "output_text")?.text ?? ""
  );
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const openAiApiKey = Deno.env.get("OPENAI_API_KEY");

  if (!openAiApiKey) {
    return jsonResponse({ error: "OPENAI_API_KEY is not configured" }, 500);
  }

  const payload = (await request.json()) as InsightRequest;

  const openAiResponse = await fetch("https://api.openai.com/v1/responses", {
    body: JSON.stringify({
      input: [
        {
          content:
            "You are Budget Buddy, a careful personal budgeting assistant. Explain the user's money patterns in plain language. Do not provide legal, tax, investment, or professional financial advice. Treat calculated totals as the source of truth. Return one short paragraph with two practical next steps.",
          role: "system",
        },
        {
          content: JSON.stringify(payload),
          role: "user",
        },
      ],
      max_output_tokens: 320,
      model: "gpt-5.6-luna",
      reasoning: {
        effort: "low",
      },
    }),
    headers: {
      Authorization: `Bearer ${openAiApiKey}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  });

  const responseBody = await openAiResponse.json();

  if (!openAiResponse.ok) {
    return jsonResponse(
      {
        error:
          responseBody?.error?.message ??
          "OpenAI could not generate insights right now",
      },
      openAiResponse.status,
    );
  }

  return jsonResponse({
    summary: extractOutputText(responseBody).trim(),
  });
});
