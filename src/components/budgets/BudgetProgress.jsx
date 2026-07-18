function BudgetProgress({ name, spent, limit }) {
  const percentage = Math.min(Math.round((spent / limit) * 100), 100);
  const isOverBudget = spent > limit;

  return (
    <div className="rounded-2xl bg-slate-900/70 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-white">{name}</p>
          <p className="text-sm text-slate-400">
            ${spent} spent of ${limit}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isOverBudget
              ? "bg-rose-500/15 text-rose-300"
              : "bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {isOverBudget ? "Over" : `${percentage}%`}
        </span>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full ${
            isOverBudget ? "bg-rose-400" : "bg-emerald-400"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default BudgetProgress;
