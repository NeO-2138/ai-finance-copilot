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
          <select
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-emerald-300/70"
            onChange={(event) => onTypeFilterChange(event.target.value)}
            value={typeFilter}
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Category</span>
          <select
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-emerald-300/70"
            onChange={(event) => onCategoryFilterChange(event.target.value)}
            value={categoryFilter}
          >
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Sort by</span>
          <select
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-emerald-300/70"
            onChange={(event) => onSortChange(event.target.value)}
            value={sortOption}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest amount</option>
            <option value="lowest">Lowest amount</option>
            <option value="description">Description A-Z</option>
          </select>
        </label>
      </div>
    </section>
  );
}

export default TransactionFilters;
