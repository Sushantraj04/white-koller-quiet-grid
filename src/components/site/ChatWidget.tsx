import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import { chatLeadSchema, type ChatMessage } from "@/lib/chat";
import { submitChatLead, sendChatMessage } from "@/lib/chat.functions";

const field =
  "w-full rounded-md border border-ink-foreground/15 bg-ink-foreground/5 px-3 py-2.5 text-sm text-ink placeholder:text-ink/40 outline-hidden transition-colors focus:border-highlight";

type Stage = "closed" | "lead" | "chat";

export function ChatWidget() {
  const [stage, setStage] = useState<Stage>("closed");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm here to help with questions about White Koller, or to set up a call. What would you like to know?" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, stage]);

  async function handleLeadSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLeadError(null);
    const form = new FormData(e.currentTarget);
    const parsed = chatLeadSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      trap: form.get("company"),
    });
    if (!parsed.success) {
      setLeadError("Please fill in a valid name, email and phone number.");
      return;
    }
    setLeadSubmitting(true);
    try {
      const res = await submitChatLead({ data: parsed.data });
      if (res.ok) {
        setLeadId(res.leadId);
        setStage("chat");
      } else {
        setLeadError("Something went wrong — please try again.");
      }
    } finally {
      setLeadSubmitting(false);
    }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || !leadId || sending) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const res = await sendChatMessage({
        data: { leadId, history: messages, message: text },
      });
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } finally {
      setSending(false);
    }
  }

  if (stage === "closed") {
    return (
      <button
        type="button"
        onClick={() => setStage("lead")}
        aria-label="Open chat with White Koller"
        title="Chat with us"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full border border-ink/10 bg-highlight text-ink shadow-lg shadow-ink/20 transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <MessageSquare aria-hidden="true" className="h-6 w-6" strokeWidth={1.9} />
        <span aria-hidden="true" className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-highlight bg-emerald-600" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex h-[32rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-ink-foreground/15 bg-ink-foreground text-ink shadow-2xl">
      <div className="flex items-center justify-between border-b border-ink/10 bg-ink px-4 py-3 text-ink-foreground">
        <span className="font-serif text-lg">White Koller</span>
        <button type="button" aria-label="Close chat" onClick={() => setStage("closed")} className="rounded-full p-1 transition-colors hover:text-highlight">
          <X className="h-5 w-5" />
        </button>
      </div>

      {stage === "lead" ? (
        <form onSubmit={handleLeadSubmit} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          <p className="text-sm text-ink/70">Share a few details so we can follow up, then ask away.</p>
          <input name="name" placeholder="Your name" required className={field} />
          <input name="email" type="email" placeholder="Email" required className={field} />
          <input name="phone" placeholder="Phone number" required className={field} />
          <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          {leadError && <p className="text-xs text-red-600">{leadError}</p>}
          <button
            type="submit"
            disabled={leadSubmitting}
            className="mt-1 w-full rounded-md border border-ink bg-ink px-4 py-2.5 text-sm font-medium text-ink-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {leadSubmitting ? "Starting…" : "Start chatting"}
          </button>
        </form>
      ) : (
        <>
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  m.role === "user" ? "ml-auto bg-ink text-ink-foreground" : "bg-ink/5 text-ink"
                }`}
              >
                {m.content}
              </div>
            ))}
            {sending && <div className="max-w-[85%] rounded-lg bg-ink/5 px-3 py-2 text-sm text-ink/50">Typing…</div>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-ink/10 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              className={field}
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send"
              className="shrink-0 rounded-md bg-ink p-2.5 text-ink-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
