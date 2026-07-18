import { useState } from "react";
import { isSupabaseConfigured, supabase } from "../../lib/supabaseClient";

function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignUp = mode === "signup";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Supabase is not configured yet. Add your project URL and publishable key to .env.local.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);

    const authResponse = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setIsSubmitting(false);

    if (authResponse.error) {
      setError(authResponse.error.message);
      return;
    }

    setMessage(
      isSignUp
        ? "Account created. Check your email if confirmation is enabled."
        : "Signed in successfully.",
    );
    onAuthSuccess?.();
    setPassword("");
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-6">
        <p className="mb-4 inline-flex rounded-full bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
          Supabase Auth
        </p>
        <h2 className="text-2xl font-bold">
          {isSignUp ? "Create your account" : "Sign in to Budget Buddy"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Authentication is wired to Supabase and will work after environment variables are configured.
        </p>
      </div>

      {!isSupabaseConfigured ? (
        <div className="mb-5 rounded-2xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">
          Supabase is not configured yet. Copy `.env.example` to `.env.local`
          and add your Supabase URL and publishable key.
        </div>
      ) : null}

      <div className="mb-5 grid grid-cols-2 gap-2">
        <button
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
            !isSignUp
              ? "border-emerald-300/70 bg-emerald-400/10 text-emerald-200"
              : "border-white/10 bg-slate-900/60 text-slate-300"
          }`}
          onClick={() => setMode("signin")}
          type="button"
        >
          Sign in
        </button>
        <button
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
            isSignUp
              ? "border-emerald-300/70 bg-emerald-400/10 text-emerald-200"
              : "border-white/10 bg-slate-900/60 text-slate-300"
          }`}
          onClick={() => setMode("signup")}
          type="button"
        >
          Sign up
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Email</span>
          <input
            autoComplete="email"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            value={email}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Password</span>
          <input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            type="password"
            value={password}
          />
        </label>

        {error ? (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        {message ? (
          <p className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {message}
          </p>
        ) : null}

        <button
          className="w-full rounded-full bg-emerald-400 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Working..." : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>
    </section>
  );
}

export default AuthForm;
