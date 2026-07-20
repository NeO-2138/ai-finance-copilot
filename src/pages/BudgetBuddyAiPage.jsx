import { useEffect, useRef, useState } from "react";
import {
  askBudgetAssistant,
  isBudgetAssistantConfigured,
} from "../services/budgetAssistantService";

const suggestedPrompts = [
  "Can I afford a $1,500 vacation next month?",
  "Which expenses should I reduce?",
  "How is my savings rate trending?",
  "Am I on track with my budget this month?",
];

// Reveals `text` a few characters at a time instead of dropping it in all
// at once, so answers feel like they're being written rather than pasted.
// Runs once per mount (each chat message only mounts once, since it's
// keyed by a stable id), so already-revealed messages never re-animate.
function TypedText({ onTick, text }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!text) {
      return undefined;
    }

    const totalSteps = 40;
    const totalDurationMs = 2130; // 0.75x speed of the original ~1600ms reveal
    const tickMs = Math.max(12, totalDurationMs / totalSteps);
    const charsPerTick = Math.max(1, Math.ceil(text.length / totalSteps));

    const intervalId = setInterval(() => {
      setVisibleCount((current) => {
        const next = Math.min(current + charsPerTick, text.length);

        if (next >= text.length) {
          clearInterval(intervalId);
        }

        return next;
      });
      onTick?.();
    }, tickMs);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const isTyping = visibleCount < text.length;

  return (
    <>
      {text.slice(0, visibleCount)}
      {isTyping ? (
        <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-current align-middle" />
      ) : null}
    </>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-1">
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
    </div>
  );
}

function ChatBubble({ message, onTick }) {
  const isUser = message.role === "user";
  const isError = message.role === "error";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
          isUser
            ? "rounded-br-sm bg-cyan-400 text-slate-950"
            : isError
              ? "rounded-bl-sm border border-rose-300/20 bg-rose-400/10 text-rose-200"
              : "rounded-bl-sm bg-slate-800/80 text-slate-100"
        }`}
      >
        {isUser || isError ? (
          message.text
        ) : (
          <TypedText onTick={onTick} text={message.text} />
        )}
      </div>
    </div>
  );
}

function BudgetBuddyAiPage({ authSession }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const accessToken = authSession?.session?.access_token;
  const canChat = isBudgetAssistantConfigured && Boolean(accessToken);
  const disabledReason = !isBudgetAssistantConfigured
    ? "Set VITE_BACKEND_URL and deploy the backend to enable this."
    : "Sign in to chat with BudgetBuddyAI about your real transactions and budgets.";

  function scrollToBottom(behavior = "smooth") {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  async function sendMessage(question) {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isSending) {
      return;
    }

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: trimmedQuestion },
    ]);
    setInput("");
    setIsSending(true);

    try {
      const answer = await askBudgetAssistant({
        accessToken,
        question: trimmedQuestion,
      });
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", text: answer },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "error",
          text:
            error instanceof Error
              ? error.message
              : "BudgetBuddyAI could not answer that question right now.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col px-6 pb-6 lg:px-8">
      <section className="mb-4 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
        <p className="mb-3 inline-flex rounded-full bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300">
          Azure AI Foundry
        </p>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          BudgetBuddyAI
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Ask anything about your real spending, budgets, and savings.
          BudgetBuddyAI pulls your actual Supabase data through our backend
          before answering - the AI key never reaches your browser.
        </p>
      </section>

      <section className="flex h-[65vh] min-h-[28rem] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04]">
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-6 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
                💬
              </div>
              <div>
                <p className="text-lg font-bold text-white">
                  Ask BudgetBuddyAI a question
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Try one of these, or type your own below.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    className="rounded-full border border-white/10 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-300/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!canChat}
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    type="button"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                onTick={() => scrollToBottom("auto")}
              />
            ))
          )}

          {isSending ? (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-slate-800/80 px-3 py-2">
                <TypingDots />
              </div>
            </div>
          ) : null}

          <div ref={messagesEndRef} />
        </div>

        <form
          className="flex gap-3 border-t border-white/10 p-4 sm:p-5"
          onSubmit={handleSubmit}
        >
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canChat || isSending}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about your spending, budgets, or savings..."
            type="text"
            value={input}
          />
          <button
            className="shrink-0 rounded-full bg-cyan-300 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
            disabled={!canChat || isSending || !input.trim()}
            type="submit"
          >
            Send
          </button>
        </form>

        {!canChat ? (
          <p className="border-t border-white/10 px-5 py-3 text-xs text-slate-400 sm:px-6">
            {disabledReason}
          </p>
        ) : null}
      </section>

      <p className="mt-4 text-xs text-slate-400">
        Answers are suggestions only, not professional financial advice.
      </p>
    </main>
  );
}

export default BudgetBuddyAiPage;
