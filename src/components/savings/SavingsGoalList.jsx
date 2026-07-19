import { formatCurrency } from "../../utils/financeCalculations";
import {
  calculateSavingsGoalProgress,
  calculateSavingsGoalRemaining,
} from "../../utils/savingsGoals";

function SavingsGoalList({
  deletingGoalId = "",
  goals,
  isSaving = false,
  onDeleteGoal,
  onEditGoal,
}) {
  if (goals.length === 0) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
        <h2 className="text-2xl font-bold">No savings goals yet</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Add your first goal to see progress and remaining amount here.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Savings goals</h2>
        <p className="mt-2 text-sm text-slate-400">
          Keep your goals visible so extra money has somewhere useful to go.
        </p>
      </div>

      <div className="space-y-4">
        {goals.map((goal) => {
          const progress = calculateSavingsGoalProgress(goal);
          const remaining = calculateSavingsGoalRemaining(goal);
          const isDeleting = deletingGoalId === goal.id;

          return (
            <article
              className="rounded-3xl border border-white/10 bg-slate-900/60 p-5"
              key={goal.id}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold">{goal.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {goal.targetDate
                      ? `Target date: ${goal.targetDate}`
                      : "No target date set"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="self-start rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-sky-300/50 hover:text-sky-200"
                    disabled={isSaving || isDeleting}
                    onClick={() => onEditGoal(goal)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="self-start rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-rose-300/50 hover:text-rose-200 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-slate-500"
                    disabled={isSaving || isDeleting}
                    onClick={() => onDeleteGoal(goal.id)}
                    type="button"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-sky-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Saved</span>
                  <span className="font-bold text-white">
                    {formatCurrency(goal.currentAmount)}
                  </span>
                </p>
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Target</span>
                  <span className="font-bold text-white">
                    {formatCurrency(goal.targetAmount)}
                  </span>
                </p>
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Remaining</span>
                  <span className="font-bold text-white">
                    {formatCurrency(remaining)}
                  </span>
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default SavingsGoalList;
