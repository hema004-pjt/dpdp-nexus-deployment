"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, RefreshCw, RotateCcw, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { ask, assistantSuggestions } from "@/services/assistantService";
import type { AssistantMessage } from "@/types";
import { cn } from "@/lib/cn";

const GREETING: AssistantMessage = {
  id: "msg_intro",
  role: "assistant",
  content:
    "I am your **DPDP Nexus Compliance & Technology Specialist**.\n\n" +
    "Ask me about statutory requirements under India's DPDP Act 2023, active assessment findings and remediation, cybersecurity concepts (encryption, TLS, Zero Trust), or browser extension setup.",
  at: "",
};

export function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<AssistantMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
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

    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      at: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setThinking(true);
    setLastFailedQuestion(null);

    try {
      const reply = await ask(trimmed, nextHistory);
      setMessages((current) => [...current, reply]);
    } catch {
      setLastFailedQuestion(trimmed);
      setMessages((current) => [
        ...current,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: "The compliance engine encountered a temporary network delay. Please retry your question.",
          at: new Date().toISOString(),
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleReset = () => {
    setMessages([GREETING]);
    setLastFailedQuestion(null);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          initial={{ x: 420, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 420, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="fixed bottom-0 right-0 top-0 z-[65] flex w-full max-w-[440px] flex-col border-l border-line bg-surface shadow-2xl"
          aria-label="Nexus assistant"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line-subtle px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-ai/10 text-ai">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Nexus AI Specialist</p>
                <div className="flex items-center gap-1.5 text-2xs text-ink-tertiary">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  <span>DPDP Act 2023 & Architecture Engine</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                className="grid h-8 w-8 place-items-center rounded-md text-ink-tertiary hover:bg-subtle hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close assistant"
                className="grid h-8 w-8 place-items-center rounded-md text-ink-tertiary hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="scrollbar-slim flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "max-w-[94%] rounded-xl px-4 py-3 text-sm leading-relaxed",
                  message.role === "user"
                    ? "ml-auto bg-surface-inverse text-ink-inverse"
                    : "border border-line bg-subtle text-ink",
                )}
              >
                <div className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-line text-sm">
                  {message.content}
                </div>
                {message.citations?.length ? (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line/60 pt-2">
                    {message.citations.map((citation) => (
                      <Link
                        key={citation.href + citation.label}
                        href={citation.href}
                        onClick={onClose}
                        className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-2xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                      >
                        {citation.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {thinking ? (
              <div className="flex items-center gap-2 rounded-xl border border-line bg-subtle px-4 py-3">
                {[0, 1, 2].map((index) => (
                  <motion.span
                    key={index}
                    className="h-2 w-2 rounded-full bg-ai"
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay: index * 0.18 }}
                  />
                ))}
                <span className="text-xs text-ink-tertiary">Synthesizing statutory guidance…</span>
              </div>
            ) : null}

            {lastFailedQuestion ? (
              <div className="flex items-center justify-between rounded-lg border border-risk-high/30 bg-risk-high/10 p-2.5 text-xs text-risk-high">
                <span>Failed to complete last query.</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => send(lastFailedQuestion)}
                  iconLeft={<RefreshCw className="h-3 w-3" />}
                >
                  Retry
                </Button>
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
                placeholder="Ask about DPDP rules, findings, encryption, or installation…"
                className="min-h-[44px] w-full resize-none rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-tertiary focus:border-accent focus:outline-none"
              />
              <Button type="submit" size="md" loading={thinking} aria-label="Send question">
                <ArrowUp className="h-4 w-4" />
              </Button>
            </form>
            <p className="mt-2 text-center text-2xs text-ink-tertiary">
              Statutory guidance based on DPDP Act 2023 statutory provisions & technical assessment evidence.
            </p>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
