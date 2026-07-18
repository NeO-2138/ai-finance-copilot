import { recentTransactions as fallbackTransactions } from "../../data/dashboardData";

function RecentTransactions({
  transactions = fallbackTransactions,
  description = "Placeholder data until Supabase is connected.",
  onDeleteTransaction,
  onEditTransaction,
}) {
  return (
    <section
      id="transactions"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Recent transactions</h2>
          <p className="text-sm text-slate-400">
            {description}
          </p>
        </div>
        <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
          {transactions.length} shown
        </span>
      </div>

      {transactions.length > 0 ? (
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div
              className="flex flex-col gap-4 rounded-2xl bg-slate-900/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              key={transaction.id ?? `${transaction.name}-${transaction.date}`}
            >
              <div className="flex items-start justify-between gap-4 sm:flex-1">
                <div>
                  <p className="font-medium">{transaction.name}</p>
                  <p className="text-sm text-slate-400">
                    {transaction.category} • {transaction.date}
                  </p>
                </div>
                <p
                  className={`shrink-0 font-bold ${
                    transaction.amount.startsWith("+")
                      ? "text-emerald-300"
                      : "text-slate-200"
                  }`}
                >
                  {transaction.amount}
                </p>
              </div>
              {onEditTransaction && onDeleteTransaction ? (
                <div className="flex gap-2">
                  <button
                    className="rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-sky-300/60 hover:text-white"
                    onClick={() => onEditTransaction(transaction)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="rounded-full border border-rose-300/20 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:border-rose-300/60 hover:text-rose-200"
                    onClick={() => onDeleteTransaction(transaction.id)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/50 p-6 text-center">
          <p className="font-medium text-white">No transactions yet</p>
          <p className="mt-2 text-sm text-slate-400">
            Add your first income or expense to see it here.
          </p>
        </div>
      )}
    </section>
  );
}

export default RecentTransactions;
