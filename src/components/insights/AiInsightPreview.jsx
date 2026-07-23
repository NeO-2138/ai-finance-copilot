const insightToneStyles = {
  amber: "border-amber-300/20 bg-amber-400/10 text-amber-200",
  emerald: "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
  rose: "border-rose-300/20 bg-rose-400/10 text-rose-200",
  sky: "border-sky-300/20 bg-sky-400/10 text-sky-200",
};

function AiInsightPreview({ insights = [], layout = "full" }) {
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

      <p className="mt-4 text-xs text-slate-400">
        Insights are suggestions only, not professional financial advice.
      </p>
    </section>
  );
}

export default AiInsightPreview;
