function AiInsightPreview() {
  return (
    <section
      id="insights"
      className="rounded-[2rem] border border-emerald-300/20 bg-emerald-400/10 p-6"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">
        AI insight preview
      </p>
      <h2 className="mt-3 text-2xl font-bold">
        Dining is slightly above plan.
      </h2>
      <p className="mt-3 leading-7 text-slate-300">
        You are close to your entertainment limit. Consider moving one social
        meal to next week to protect your savings goal.
      </p>
      <p className="mt-4 text-xs text-slate-400">
        AI insights are suggestions only, not professional financial advice.
      </p>
    </section>
  );
}

export default AiInsightPreview;
