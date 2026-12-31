"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";

type Message = { id: number; role: "user" | "assistant"; content: string };

const suggestions = ["What does Interview Master do?", "Which tools has Rajesh used?", "How do I get in touch?"];

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => field.current?.focus(), []);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, waiting]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || waiting) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { id: m.length, role: "user", content }]);
    setInput("");
    setWaiting(true);

    let reply = "That didn't go through. Try again, or use the contact page to reach Rajesh.";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, history }),
      });
      const data = await res.json();
      if (res.ok && data.reply) reply = data.reply;
    } catch {
      // The fallback reply above covers this.
    }
    setMessages((m) => [...m, { id: m.length, role: "assistant", content: reply }]);
    setWaiting(false);
  }

  return (
    <section
      role="dialog"
      aria-label="Ask an AI about Rajesh's work"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="chat-panel flex h-[min(34rem,calc(100svh-6rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden bg-ground text-base shadow-2xl ring-2 ring-ink"
    >
      <header className="flex items-start justify-between gap-4 py-4 pr-3 pl-5">
        <div>
          <h2 className="item-title">Ask about my work</h2>
          <p className="text-[0.9375rem] text-muted">An AI answers here, and it can be wrong.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="grid size-11 shrink-0 cursor-pointer place-items-center"
        >
          <X className="size-5" />
        </button>
      </header>

      <div ref={log} aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
        {messages.length === 0 &&
          suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="cursor-pointer bg-surface px-4 py-3 text-left transition-colors hover:bg-accent hover:text-(--on-accent)"
            >
              {s}
            </button>
          ))}
        {messages.map((m) => (
          <p
            key={m.id}
            className={`max-w-[88%] px-4 py-2.5 break-words whitespace-pre-line ${
              m.role === "user" ? "self-end bg-accent text-(--on-accent)" : "self-start bg-surface"
            }`}
          >
            {m.content}
          </p>
        ))}
        {waiting && <p className="self-start px-3 py-2 text-muted">Thinking…</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 p-3"
      >
        <label className="flex-1">
          <span className="sr-only">Your question</span>
          <textarea
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={2}
            maxLength={1000}
            placeholder="Type a question"
            className="field mt-0 resize-none"
          />
        </label>
        <button type="submit" disabled={waiting || !input.trim()} aria-label="Send" className="button w-13 shrink-0 px-0">
          <Send className="size-5" />
        </button>
      </form>
    </section>
  );
}
