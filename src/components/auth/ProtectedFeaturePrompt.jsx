function ProtectedFeaturePrompt({ featureName, onGoToAccount }) {
  return (
    <section className="rounded-[2rem] border border-emerald-300/20 bg-emerald-400/10 p-6 sm:p-8">
      <p className="mb-4 inline-flex rounded-full bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
        Sign in required
      </p>
      <h2 className="text-3xl font-black tracking-tight text-white">
        Sign in to use {featureName} with Supabase.
      </h2>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">
        Your project is configured for account-backed data. Signing in keeps
        your financial records private and lets Row Level Security protect your
        transactions and budgets.
      </p>
      <button
        className="mt-6 rounded-full bg-emerald-400 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-300"
        onClick={onGoToAccount}
        type="button"
      >
        Go to Account
      </button>
    </section>
  );
}

export default ProtectedFeaturePrompt;
