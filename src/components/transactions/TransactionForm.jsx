import { useState } from "react";

const transactionTypes = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

const categories = [
  "Food",
  "Transport",
  "Dining",
  "Income",
  "Entertainment",
  "Bills",
  "Savings",
  "Other",
];

const initialFormValues = {
  type: "expense",
  description: "",
  category: "Food",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
};

function getInitialFormValues(editingTransaction) {
  if (!editingTransaction) {
    return initialFormValues;
  }

  return {
    type: editingTransaction.type,
    description: editingTransaction.name,
    category: editingTransaction.category,
    amount: String(editingTransaction.amountValue),
    date: editingTransaction.dateValue,
  };
}

function TransactionForm({
  editingTransaction,
  onCancelEdit,
  onSaveTransaction,
}) {
  const [formValues, setFormValues] = useState(() =>
    getInitialFormValues(editingTransaction),
  );
  const [error, setError] = useState("");
  const isEditing = Boolean(editingTransaction);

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

    const trimmedDescription = formValues.description.trim();
    const amountNumber = Number(formValues.amount);

    if (!trimmedDescription) {
      setError("Please enter a short description.");
      return;
    }

    if (!formValues.category) {
      setError("Please choose a category.");
      return;
    }

    if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }

    if (!formValues.date) {
      setError("Please choose a transaction date.");
      return;
    }

    onSaveTransaction({
      id: editingTransaction?.id ?? crypto.randomUUID(),
      type: formValues.type,
      name: trimmedDescription,
      category: formValues.category,
      amountValue: amountNumber,
      amount:
        formValues.type === "income"
          ? `+$${amountNumber.toFixed(2)}`
          : `-$${amountNumber.toFixed(2)}`,
      date: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
      }).format(new Date(`${formValues.date}T00:00:00`)),
      dateValue: formValues.date,
    });

    setFormValues(initialFormValues);
    setError("");
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">
          {isEditing ? "Edit transaction" : "Add transaction"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {isEditing
            ? "Update the selected transaction before saving it."
            : "This saves to local page state for now. Supabase storage comes later."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-300">
            Transaction type
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {transactionTypes.map((type) => (
              <label
                className={`cursor-pointer rounded-2xl border px-4 py-3 text-center text-sm font-semibold transition ${
                  formValues.type === type.value
                    ? "border-emerald-300/70 bg-emerald-400/10 text-emerald-200"
                    : "border-white/10 bg-slate-900/60 text-slate-300"
                }`}
                key={type.value}
              >
                <input
                  checked={formValues.type === type.value}
                  className="sr-only"
                  name="type"
                  onChange={handleChange}
                  type="radio"
                  value={type.value}
                />
                {type.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Description</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70"
            name="description"
            onChange={handleChange}
            placeholder="e.g. Groceries"
            type="text"
            value={formValues.description}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Amount</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70"
              min="0.01"
              name="amount"
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={formValues.amount}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">Date</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-emerald-300/70"
              name="date"
              onChange={handleChange}
              type="date"
              value={formValues.date}
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Category</span>
          <select
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-emerald-300/70"
            name="category"
            onChange={handleChange}
            value={formValues.category}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        {error ? (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          {isEditing ? (
            <button
              className="rounded-full border border-white/10 px-6 py-3 font-bold text-slate-200 transition hover:border-white/30 hover:text-white sm:flex-1"
              onClick={onCancelEdit}
              type="button"
            >
              Cancel
            </button>
          ) : null}
          <button className="rounded-full bg-emerald-400 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-300 sm:flex-1">
            {isEditing ? "Update transaction" : "Save transaction"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default TransactionForm;
