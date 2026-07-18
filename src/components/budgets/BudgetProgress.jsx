function BudgetProgress({ id, limit, name, onDeleteCategory, spent }) {
  const percentage = Math.min(Math.round((spent / limit) * 100), 100);
  const isOverBudget = spent > limit;
  const isNearLimit = !isOverBudget && percentage >= 80;

  return (
    <div className="rounded-2xl bg-slate-900/70 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-white">{name}</p>
          <p className="text-sm text-slate-400">
            ${spent.toFixed(2)} spent of ${limit.toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isOverBudget
                ? "bg-rose-500/15 text-rose-300"
                : isNearLimit
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-emerald-500/15 text-emerald-300"
            }`}
          >
            {isOverBudget ? "Over" : `${percentage}%`}
          </span>
          {onDeleteCategory ? (
            <button
              className="rounded-full border border-rose-300/20 px-3 py-1 text-xs font-semibold text-rose-300 transition hover:border-rose-300/60 hover:text-rose-200"
              onClick={() => onDeleteCategory(id)}
              type="button"
            >
              Delete
            </button>
          ) : null}
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full ${
            isOverBudget
              ? "bg-rose-400"
              : isNearLimit
                ? "bg-amber-300"
                : "bg-emerald-400"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {isOverBudget || isNearLimit ? (
        <p
          className={`mt-3 text-sm ${
            isOverBudget ? "text-rose-300" : "text-amber-200"
          }`}
        >
          {isOverBudget
            ? "This category is over budget."
            : "This category is close to its limit."}
        </p>
      ) : null}
    </div>
  );
}

export default BudgetProgress;
