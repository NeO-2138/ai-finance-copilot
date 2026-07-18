import { navigationItems } from "../../data/dashboardData";

function AppHeader({ activePage, isAuthLoading, onPageChange, onSignOut, user }) {
  return (
    <header className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400 text-xl font-black text-slate-950">
          B
        </div>
        <div>
          <p className="text-lg font-bold">Budget Buddy</p>
          <p className="text-sm text-slate-400">Your friendly money coach</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:items-end">
        <nav aria-label="Main navigation" className="flex flex-wrap gap-2 text-sm">
          {navigationItems.map((item) => (
            <button
              className={`rounded-full border px-4 py-2 transition ${
                activePage === item.value
                  ? "border-emerald-300/60 bg-emerald-400/10 text-white"
                  : "border-white/10 text-slate-300 hover:border-emerald-300/60 hover:text-white"
              }`}
              key={item.value}
              onClick={() => onPageChange(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="rounded-full bg-white/10 px-3 py-1">
            {isAuthLoading
              ? "Checking account..."
              : user
                ? `Signed in as ${user.email}`
                : "Not signed in"}
          </span>
          {user ? (
            <button
              className="rounded-full border border-white/10 px-3 py-1 font-semibold text-slate-300 transition hover:border-rose-300/50 hover:text-rose-200"
              onClick={onSignOut}
              type="button"
            >
              Sign out
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
