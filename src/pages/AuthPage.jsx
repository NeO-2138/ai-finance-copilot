import AuthForm from "../components/auth/AuthForm";
import ProfileCard from "../components/profile/ProfileCard";

function AuthPage({ authSession }) {
  const { authError, isAuthLoading, isSupabaseConfigured, signOut, user } =
    authSession;

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
          Account access
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Keep each user&apos;s budget private.
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">
          This is the first Supabase foundation step. The sign-in form is ready
          for real authentication once the project URL and publishable key are
          added locally.
        </p>
        <div className="mt-6 rounded-2xl bg-slate-900/70 p-4 text-sm text-slate-300">
          Never put a Supabase service-role or secret key in frontend code.
          Budget Buddy should use Row Level Security so each user can only
          access their own records.
        </div>
        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
          <p>
            Status:{" "}
            {isAuthLoading
              ? "Checking account..."
              : user
                ? `Signed in as ${user.email}`
                : isSupabaseConfigured
                  ? "Not signed in"
                  : "Supabase not configured"}
          </p>
          {authError ? (
            <p className="mt-2 text-rose-300">Auth issue: {authError}</p>
          ) : null}
          {user ? (
            <button
              className="mt-4 rounded-full border border-rose-300/20 px-4 py-2 font-semibold text-rose-300 transition hover:border-rose-300/60 hover:text-rose-200"
              onClick={signOut}
              type="button"
            >
              Sign out
            </button>
          ) : null}
        </div>
      </section>

      <div className="space-y-6">
        <AuthForm />
        <ProfileCard isSupabaseConfigured={isSupabaseConfigured} user={user} />
      </div>
    </main>
  );
}

export default AuthPage;
