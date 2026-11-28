import { Send } from "lucide-react";
import { sendMessage } from "@/app/app/actions";
import { relTime } from "@/lib/app/format";
import type { Message } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export default function MessageThread({
  messages,
  me,
  name,
  threadId,
  compact = false,
}: {
  messages: Message[];
  me: "student" | "teacher";
  name: string;
  threadId: string;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col">
      <div className={cn("space-y-3 overflow-y-auto px-1 py-2", compact ? "max-h-64" : "max-h-[26rem]")}>
        {messages.length === 0 && (
          <div className="rounded-xl bg-[#faf9f9] p-4 text-xs text-[#999]">
            No messages yet. Say hello to {name.split(" ")[0]}.
          </div>
        )}
        {messages.map((m) => {
          const mine = m.from === me;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
                  mine
                    ? "rounded-br-sm bg-[#f15a29] text-white"
                    : "rounded-bl-sm bg-[#f4f4f5] text-[#333]",
                )}
              >
                <div className="whitespace-pre-line leading-relaxed">{m.text}</div>
                <div className={cn("mt-1 text-[10px]", mine ? "text-white/60" : "text-[#999]")}>
                  {relTime(m.at)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form action={sendMessage} className="mt-3 flex items-end gap-2 border-t border-[#f1f1f1] pt-3">
        <input type="hidden" name="threadId" value={threadId} />
        <textarea
          name="text"
          rows={1}
          required
          placeholder={`Message ${name.split(" ")[0]}…`}
          className="min-h-10 flex-1 resize-none rounded-xl bg-[#f7f7f8] px-3 py-2.5 text-sm outline-none placeholder:text-[#aaa] focus:ring-2 focus:ring-[#f15a29]/20"
        />
        <button
          type="submit"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f15a29] text-white"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
