import { recentTransactions } from "../../data/dashboardData";

function RecentTransactions() {
  return (
    <section
      id="transactions"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Recent transactions</h2>
          <p className="text-sm text-slate-400">
            Placeholder data until Supabase is connected.
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
          Coming soon
        </span>
      </div>

      <div className="space-y-3">
        {recentTransactions.map((transaction) => (
          <div
            className="flex items-center justify-between gap-4 rounded-2xl bg-slate-900/70 p-4"
            key={`${transaction.name}-${transaction.date}`}
          >
            <div>
              <p className="font-medium">{transaction.name}</p>
              <p className="text-sm text-slate-400">
                {transaction.category} • {transaction.date}
              </p>
            </div>
            <p
              className={`font-bold ${
                transaction.amount.startsWith("+")
                  ? "text-emerald-300"
                  : "text-slate-200"
              }`}
            >
              {transaction.amount}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecentTransactions;
