import { useState } from "react";

const initialFormValues = {
  name: "",
  spent: "",
  limit: "",
};

function BudgetCategoryForm({ isSupabaseMode = false, onAddCategory }) {
  const [formValues, setFormValues] = useState(initialFormValues);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = formValues.name.trim();
    const spentNumber = Number(formValues.spent);
    const limitNumber = Number(formValues.limit);

    if (!trimmedName) {
      setError("Please enter a budget category name.");
      return;
    }

    if (!isSupabaseMode && (!Number.isFinite(spentNumber) || spentNumber < 0)) {
      setError("Spent amount must be 0 or higher.");
      return;
    }

    if (!Number.isFinite(limitNumber) || limitNumber <= 0) {
      setError("Limit must be greater than 0.");
      return;
    }

    onAddCategory({
      id: crypto.randomUUID(),
      name: trimmedName,
      spent: isSupabaseMode ? 0 : spentNumber,
      limit: limitNumber,
    });

    setFormValues(initialFormValues);
    setError("");
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Add category limit</h2>
        <p className="mt-2 text-sm text-slate-400">
          {isSupabaseMode
            ? "Set a category limit. Spending is calculated from saved expense transactions."
            : "Create a local category budget before database storage is added."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Category</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-300/70"
            name="name"
            onChange={handleChange}
            placeholder="e.g. Groceries"
            type="text"
            value={formValues.name}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          {!isSupabaseMode ? (
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Spent</span>
              <input
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-300/70"
                min="0"
                name="spent"
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                type="number"
                value={formValues.spent}
              />
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm font-medium text-slate-300">Limit</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-300/70"
              min="0.01"
              name="limit"
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={formValues.limit}
            />
          </label>
        </div>

        {error ? (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <button className="w-full rounded-full bg-amber-300 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-amber-950/30 transition hover:bg-amber-200">
          Add category
        </button>
      </form>
    </section>
  );
}

export default BudgetCategoryForm;
