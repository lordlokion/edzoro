"use client";

import * as React from "react";
import { Send, Sparkles } from "lucide-react";
import { askEdzoro } from "@/app/app/actions";

const suggestions = [
  "What should I study today?",
  "Which chapter is my weakest?",
  "What's my predicted score?",
  "When is my next class?",
  "I feel stuck. Motivate me.",
];

type Exchange = { q: string; a: string };

export default function AskEdzoro() {
  const [exchanges, setExchanges] = React.useState<Exchange[]>([]);
  const [value, setValue] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || pending) return;
    setValue("");
    startTransition(async () => {
      const a = await askEdzoro(q);
      setExchanges((prev) => [...prev, { q, a }]);
    });
  };

  return (
    <div className="rounded-2xl border border-[#ececec] bg-white">
      <div className="flex items-center gap-2 border-b border-[#f1f1f1] px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#5b6cff] to-[#8b9bff]">
          <Sparkles className="h-4 w-4 text-white" />
        </span>
        <div>
          <div className="text-sm font-bold text-[#2d2d2d]">Ask Edzoro</div>
          <div className="text-[11px] text-[#999]">Answers grounded in your own learning data</div>
        </div>
      </div>

      <div className="max-h-80 space-y-4 overflow-y-auto px-4 py-4">
        {exchanges.length === 0 && !pending && (
          <div className="rounded-xl bg-[#faf9f9] p-4 text-sm text-[#666]">
            Hi! I can see your classes, homework, mastery and test scores. Ask me
            anything — or tap a suggestion below.
          </div>
        )}
        {exchanges.map((ex, i) => (
          <div key={i} className="space-y-2">
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#f15a29] px-3.5 py-2 text-sm text-white">
              {ex.q}
            </div>
            <div className="w-fit max-w-[92%] whitespace-pre-line rounded-2xl rounded-bl-sm bg-[#f7f7f8] px-3.5 py-2.5 text-sm leading-relaxed text-[#333]">
              {ex.a}
            </div>
          </div>
        ))}
        {pending && (
          <div className="flex items-center gap-1.5 text-xs text-[#999]">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#f15a29]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#f15a29] [animation-delay:120ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#f15a29] [animation-delay:240ms]" />
            Reading your progress…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            disabled={pending}
            className="rounded-full border border-[#ececec] px-2.5 py-1 text-[11px] font-medium text-[#666] transition-colors hover:border-[#f15a29]/40 hover:text-[#f15a29] disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(value);
        }}
        className="flex items-center gap-2 border-t border-[#f1f1f1] p-3"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask about your progress, homework or plan…"
          className="min-w-0 flex-1 rounded-xl bg-[#f7f7f8] px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none placeholder:text-[#aaa] focus:ring-2 focus:ring-[#f15a29]/20"
        />
        <button
          type="submit"
          disabled={pending || !value.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f15a29] text-white transition-opacity disabled:opacity-40"
          aria-label="Ask Edzoro"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
