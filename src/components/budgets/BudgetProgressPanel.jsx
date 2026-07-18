import { budgetCategories as fallbackBudgetCategories } from "../../data/dashboardData";
import BudgetProgress from "./BudgetProgress";

function BudgetProgressPanel({
  budgetCategories = fallbackBudgetCategories,
  onDeleteCategory,
}) {
  return (
    <section
      id="budgets"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6"
    >
      <h2 className="text-2xl font-bold">Budget progress</h2>
      <p className="mt-2 text-sm text-slate-400">
        Watch categories before they go over the limit.
      </p>
      {budgetCategories.length > 0 ? (
        <div className="mt-5 space-y-3">
          {budgetCategories.map((category) => (
            <BudgetProgress
              key={category.id ?? category.name}
              onDeleteCategory={onDeleteCategory}
              {...category}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-white/10 bg-slate-900/50 p-6 text-center">
          <p className="font-medium text-white">No budget categories yet</p>
          <p className="mt-2 text-sm text-slate-400">
            Add your first category limit to start tracking progress.
          </p>
        </div>
      )}
    </section>
  );
}

export default BudgetProgressPanel;
