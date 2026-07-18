import { useState } from "react";

const insightToneStyles = {
  amber: "border-amber-300/20 bg-amber-400/10 text-amber-300",
  emerald: "border-emerald-300/20 bg-emerald-400/10 text-emerald-300",
  rose: "border-rose-300/20 bg-rose-400/10 text-rose-300",
  sky: "border-sky-300/20 bg-sky-400/10 text-sky-300",
};

function AiInsightPreview({
  canGenerateAiInsights = false,
  disabledReason = "",
  insights = [],
  onGenerateAiSummary = async () => "",
}) {
  const [aiSummary, setAiSummary] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerateAiSummary() {
    setErrorMessage("");
    setIsGenerating(true);

    try {
      const summary = await onGenerateAiSummary();
      setAiSummary(summary);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "AI insights are not available right now.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section
      id="insights"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
        AI insight foundation
      </p>
      <h2 className="mt-3 text-2xl font-bold">Helpful coaching from your data.</h2>
      <p className="mt-3 leading-7 text-slate-300">
        These insights are calculated from your transactions and budgets first.
        Later, AI can rewrite or expand them without changing the money math.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {insights.map((insight) => (
          <article
            className={`rounded-3xl border p-5 ${
              insightToneStyles[insight.tone] ?? insightToneStyles.sky
            }`}
            key={insight.id}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">
              {insight.label}
            </p>
            <h3 className="mt-3 text-xl font-bold text-white">{insight.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-200">{insight.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-5 rounded-3xl border border-violet-300/20 bg-violet-400/10 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
              OpenAI coach
            </p>
            <h3 className="mt-3 text-xl font-bold text-white">
              Generate a plain-English money summary.
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Your frontend never stores an OpenAI secret. The request goes
              through a Supabase Edge Function when you deploy it.
            </p>
          </div>
          <button
            className="rounded-full bg-violet-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
            disabled={!canGenerateAiInsights || isGenerating}
            onClick={handleGenerateAiSummary}
            type="button"
          >
            {isGenerating ? "Generating..." : "Generate AI summary"}
          </button>
        </div>

        {aiSummary ? (
          <p className="mt-4 rounded-2xl bg-slate-950/40 p-4 text-sm leading-6 text-slate-100">
            {aiSummary}
          </p>
        ) : null}

        {errorMessage ? (
          <p className="mt-4 rounded-2xl bg-rose-400/10 p-4 text-sm leading-6 text-rose-200">
            {errorMessage}
          </p>
        ) : null}

        {!canGenerateAiInsights && disabledReason ? (
          <p className="mt-4 text-sm leading-6 text-slate-400">
            {disabledReason}
          </p>
        ) : null}
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Insights are suggestions only, not professional financial advice.
      </p>
    </section>
  );
}

export default AiInsightPreview;
