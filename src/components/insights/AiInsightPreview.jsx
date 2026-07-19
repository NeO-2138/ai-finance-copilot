import { useState } from "react";

const insightToneStyles = {
  amber: "border-amber-300/20 bg-amber-400/10 text-amber-200",
  emerald: "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
  rose: "border-rose-300/20 bg-rose-400/10 text-rose-200",
  sky: "border-sky-300/20 bg-sky-400/10 text-sky-200",
};

function AiInsightPreview({
  canGenerateAiInsights = false,
  disabledReason = "",
  insights = [],
  layout = "full",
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

  const isCompact = layout === "compact";

  return (
    <section
      id="insights"
      className="rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-5 sm:p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
        Money insights
      </p>
      <h2 className="mt-2 text-xl font-bold sm:text-2xl">
        Simple notes from your data
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        Budget Buddy calculates the numbers first, then turns them into plain
        reminders you can act on.
      </p>

      <div
        className={
          isCompact
            ? "mt-5 space-y-3"
            : "mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        }
      >
        {insights.map((insight) => (
          <article
            className={`rounded-2xl border p-4 ${
              insightToneStyles[insight.tone] ?? insightToneStyles.sky
            }`}
            key={insight.id}
          >
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              {insight.label}
            </p>
            <h3 className="mt-2 text-base font-bold leading-6 text-white">
              {insight.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{insight.body}</p>
          </article>
        ))}
      </div>

      {isCompact ? null : (
        <div className="mt-5 rounded-2xl border border-violet-300/20 bg-violet-400/10 p-5">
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
      )}

      <p className="mt-4 text-xs text-slate-400">
        Insights are suggestions only, not professional financial advice.
      </p>
    </section>
  );
}

export default AiInsightPreview;
