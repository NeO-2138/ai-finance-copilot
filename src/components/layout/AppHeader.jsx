import { navigationItems } from "../../data/dashboardData";

function AppHeader() {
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

      <nav aria-label="Main navigation" className="flex flex-wrap gap-2 text-sm">
        {navigationItems.map((item) => (
          <a
            className="rounded-full border border-white/10 px-4 py-2 text-slate-300 transition hover:border-emerald-300/60 hover:text-white"
            href={`#${item.toLowerCase()}`}
            key={item}
          >
            {item}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default AppHeader;
