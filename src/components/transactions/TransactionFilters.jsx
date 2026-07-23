import Select from "../ui/Select";

const typeOptions = [
  { label: "All types", value: "all" },
  { label: "Income", value: "income" },
  { label: "Expense", value: "expense" },
];

const sortOptions = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Highest amount", value: "highest" },
  { label: "Lowest amount", value: "lowest" },
  { label: "Description A-Z", value: "description" },
];

function TransactionFilters({
  categoryFilter,
  categoryOptions,
  onCategoryFilterChange,
  onSearchChange,
  onSortChange,
  onTypeFilterChange,
  resultCount,
  searchTerm,
  sortOption,
  totalCount,
  typeFilter,
}) {
  return (
    <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Find transactions</h2>
          <p className="text-sm text-slate-400">
            Showing {resultCount} of {totalCount} transactions.
          </p>
        </div>
        <button
          className="self-start rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-white/30 hover:text-white sm:self-auto"
          onClick={() => {
            onSearchChange("");
            onTypeFilterChange("all");
            onCategoryFilterChange("all");
            onSortChange("newest");
          }}
          type="button"
        >
          Clear filters
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.75fr_0.75fr_0.9fr]">
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Search</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by description or category"
            type="search"
            value={searchTerm}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Type</span>
          <Select
            accent="emerald"
            onChange={(event) => onTypeFilterChange(event.target.value)}
            options={typeOptions}
            value={typeFilter}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Category</span>
          <Select
            accent="emerald"
            onChange={(event) => onCategoryFilterChange(event.target.value)}
            options={[
              { label: "All categories", value: "all" },
              ...categoryOptions.map((category) => ({
                label: category,
                value: category,
              })),
            ]}
            value={categoryFilter}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Sort by</span>
          <Select
            accent="emerald"
            onChange={(event) => onSortChange(event.target.value)}
            options={sortOptions}
            value={sortOption}
          />
        </label>
      </div>
    </section>
  );
}

export default TransactionFilters;
