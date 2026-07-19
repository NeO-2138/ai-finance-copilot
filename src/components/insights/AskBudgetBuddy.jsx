import { useState } from "react";

function AskBudgetBuddy({
  canAsk = false,
  disabledReason = "",
  onAskQuestion = async () => "",
}) {
  const [answer, setAnswer] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [question, setQuestion] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
      setErrorMessage("Type a question first.");
      return;
    }

    setErrorMessage("");
    setIsAsking(true);

    try {
      const response = await onAskQuestion(trimmedQuestion);
      setAnswer(response);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Budget Buddy could not answer that question right now.",
      );
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
        Azure AI Foundry
      </p>
      <h3 className="mt-3 text-xl font-bold text-white">
        Ask Budget Buddy a question.
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        Your question goes to our backend, which pulls your real
        transactions and budgets from Supabase, then asks Azure AI Foundry
        to explain them. The AI key never reaches your browser.
      </p>

      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <input
          className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70"
          disabled={!canAsk || isAsking}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="e.g. Can I afford a $1,500 vacation next month?"
          type="text"
          value={question}
        />
        <button
          className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
          disabled={!canAsk || isAsking}
          type="submit"
        >
          {isAsking ? "Asking..." : "Ask"}
        </button>
      </form>

      {answer ? (
        <p className="mt-4 rounded-2xl bg-slate-950/40 p-4 text-sm leading-6 text-slate-100">
          {answer}
        </p>
      ) : null}

      {errorMessage ? (
        <p className="mt-4 rounded-2xl bg-rose-400/10 p-4 text-sm leading-6 text-rose-200">
          {errorMessage}
        </p>
      ) : null}

      {!canAsk && disabledReason ? (
        <p className="mt-4 text-sm leading-6 text-slate-400">{disabledReason}</p>
      ) : null}

      <p className="mt-4 text-xs text-slate-400">
        Answers are suggestions only, not professional financial advice.
      </p>
    </section>
  );
}

export default AskBudgetBuddy;
