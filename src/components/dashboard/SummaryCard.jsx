const toneClasses = {
  emerald: "from-emerald-400/20 to-emerald-500/5 text-emerald-300",
  sky: "from-sky-400/20 to-sky-500/5 text-sky-300",
  amber: "from-amber-400/20 to-amber-500/5 text-amber-300",
  violet: "from-violet-400/20 to-violet-500/5 text-violet-300",
};

function SummaryCard({ label, value, detail, tone }) {
  const selectedTone = toneClasses[tone] ?? toneClasses.emerald;
  const textTone = selectedTone.split(" ").at(-1);

  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-xl shadow-slate-950/20">
      <div
        className={`mb-5 h-2 w-16 rounded-full bg-gradient-to-r ${selectedTone}`}
      />
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      <p className={`mt-3 text-sm ${textTone}`}>{detail}</p>
    </article>
  );
}

export default SummaryCard;
