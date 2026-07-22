function DashboardHero({ onAddTransaction }) {
  return (
    <section
      id="dashboard"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-slate-950/30 sm:p-8"
    >
      <p className="mb-4 inline-flex rounded-full bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
        July budget preview
      </p>
      <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
            Know your money before it surprises you.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Track spending, catch budget risks early, and get simple
            suggestions that help you stay in control.
          </p>
        </div>
        <button
          className="rounded-full bg-emerald-400 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-300"
          onClick={onAddTransaction}
          type="button"
        >
          Add transaction
        </button>
      </div>
    </section>
  );
}

export default DashboardHero;
