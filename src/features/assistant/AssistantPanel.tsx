"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { ask, assistantSuggestions } from "@/services/assistantService";
import type { AssistantMessage } from "@/types";
import { cn } from "@/lib/cn";

const GREETING: AssistantMessage = {
  id: "msg_intro",
  role: "assistant",
  content:
    "I can explain what this assessment found and where the evidence sits. This Stage 1 build answers from a fixed demonstration script — it is not connected to a live model yet.",
  at: "",
};

export function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<AssistantMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const send = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || thinking) return;
    setMessages((current) => [
      ...current,
      { id: `u_${Date.now()}`, role: "user", content: trimmed, at: "" },
    ]);
    setInput("");
    setThinking(true);
    const reply = await ask(trimmed);
    setMessages((current) => [...current, reply]);
    setThinking(false);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          initial={{ x: 420, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 420, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="fixed bottom-0 right-0 top-0 z-[65] flex w-full max-w-[420px] flex-col border-l border-line bg-surface shadow-xl"
          aria-label="Nexus assistant"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line-subtle px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-ai/10 text-ai">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Nexus Assistant</p>
                <p className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">
                  Demo responses
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="grid h-9 w-9 place-items-center rounded-md text-ink-tertiary hover:bg-subtle hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="scrollbar-slim flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "max-w-[92%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed",
                  message.role === "user"
                    ? "ml-auto bg-surface-inverse text-ink-inverse"
                    : "border border-line bg-subtle text-ink",
                )}
              >
                <p className="whitespace-pre-line">{message.content}</p>
                {message.citations?.length ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {message.citations.map((citation) => (
                      <Link
                        key={citation.href + citation.label}
                        href={citation.href}
                        onClick={onClose}
                        className="rounded-full border border-line bg-surface px-2 py-0.5 text-2xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                      >
                        {citation.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {thinking ? (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-subtle px-3.5 py-2.5">
                {[0, 1, 2].map((index) => (
                  <motion.span
                    key={index}
                    className="h-1.5 w-1.5 rounded-full bg-ai"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay: index * 0.16 }}
                  />
                ))}
                <span className="text-xs text-ink-tertiary">Composing an answer…</span>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line-subtle px-4 py-3">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {assistantSuggestions.slice(0, 4).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-full border border-line bg-subtle px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(input);
              }}
              className="flex items-end gap-2"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Ask the Nexus assistant
              </label>
              <textarea
                id="assistant-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void send(input);
                  }
                }}
                rows={2}
                placeholder="Ask about this assessment…"
                className="min-h-[44px] w-full resize-none rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-tertiary"
              />
              <Button type="submit" size="md" loading={thinking} aria-label="Send question">
                <ArrowUp className="h-4 w-4" />
              </Button>
            </form>
            <Notice tone="ai" className="mt-3">
              Answers are generated assistance, not legal advice. Verify against the linked evidence.
            </Notice>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
